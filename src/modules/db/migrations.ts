/**
 * Raw-SQL migration runner (no ORM). Files are `db/migrations/NNN_name.sql`, applied in version
 * order on one dedicated connection opened with `multipleStatements` (used only here and by the
 * test-database helper, never by the app pool). Each applied file is recorded in
 * `schema_migrations (version, checksum, applied_at)`; the runner refuses to start when the text
 * of an applied file has changed.
 *
 * MySQL DDL causes an implicit commit, so a file is NOT atomic: if statement N fails, statements
 * before it stay applied and the version is not recorded. Fix forward (or restore) by hand, as the
 * design doc's migration plan says: https://dev.mysql.com/doc/refman/8.4/en/implicit-commit.html
 *
 * Runs under plain Node (type stripping) from `scripts/`, so this file imports no `@/` aliases and
 * uses only erasable TypeScript syntax.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createConnection, type Connection, type RowDataPacket } from "mysql2/promise";

export const migrationsDir = path.resolve(process.cwd(), "db/migrations");
export const seedFile = path.resolve(process.cwd(), "db/seed/p0_arit_net_11.sql");

const fileNamePattern = /^(\d{3})_[a-z0-9_]+\.sql$/;

export interface MigrationFile {
  version: string;
  name: string;
  checksum: string;
}

export interface AppliedMigration {
  version: string;
  checksum: string;
}

/** Normalises CRLF and a UTF-8 BOM so a Windows checkout hashes the same as Linux. */
function normalise(sql: string) {
  return sql.replace(/^﻿/, "").replace(/\r\n/g, "\n");
}

export function migrationChecksum(sql: string) {
  return createHash("sha256").update(normalise(sql), "utf8").digest("hex");
}

export function readSqlFile(file: string) {
  return normalise(readFileSync(file, "utf8"));
}

/** Lists `NNN_*.sql` in version order; throws on a badly named file, a duplicate or a gap. */
export function listMigrationFiles(dir: string): MigrationFile[] {
  const files = readdirSync(dir)
    .filter((name) => name.toLowerCase().endsWith(".sql"))
    .map((name) => {
      const match = fileNamePattern.exec(name);
      if (!match) throw new Error(`Migration file ${name} must be named NNN_lower_snake_case.sql`);
      return { version: match[1], name, checksum: migrationChecksum(readFileSync(path.join(dir, name), "utf8")) };
    })
    .sort((a, b) => a.version.localeCompare(b.version));

  files.forEach((file, index) => {
    const expected = String(index + 1).padStart(3, "0");
    if (file.version !== expected) {
      throw new Error(
        file.version < expected
          ? `Migration version ${file.version} is used by more than one file`
          : `Migration version ${expected} is missing (found ${file.name})`,
      );
    }
  });
  return files;
}

/** Pending files, or an error when the applied history no longer matches the files on disk. */
export function planMigrations(files: MigrationFile[], applied: AppliedMigration[]): MigrationFile[] {
  const byVersion = new Map(files.map((file) => [file.version, file]));
  for (const row of applied) {
    const file = byVersion.get(row.version);
    if (!file) throw new Error(`Applied migration ${row.version} has no file in db/migrations`);
    if (file.checksum !== row.checksum) {
      throw new Error(
        `Migration ${file.name} was changed after it was applied (checksum differs). ` +
          "Never edit an applied migration; add a new NNN_*.sql file instead.",
      );
    }
  }
  const appliedVersions = new Set(applied.map(({ version }) => version));
  return files.filter(({ version }) => !appliedVersions.has(version));
}

/** Connection options for migrations and seeding: multi-statement, utf8mb4, UTC. */
export function migrationConnectionOptions(uri: string) {
  return { uri, multipleStatements: true, charset: "utf8mb4_0900_ai_ci", timezone: "Z" } as const;
}

/** Error text with the URL and its password (raw or percent-decoded) replaced by `***`. */
export function safeErrorMessage(error: unknown, url: string) {
  let message = error instanceof Error ? error.message : String(error);
  const secrets = [url];
  try {
    const { password } = new URL(url);
    if (password) secrets.push(password, decodeURIComponent(password));
  } catch {
    // Unparseable URL: only the whole string can be redacted.
  }
  for (const secret of secrets.filter(Boolean).sort((a, b) => b.length - a.length)) {
    message = message.split(secret).join("***");
  }
  return message;
}

/**
 * Opens the migration/seed connection. mysql2 parses the URI synchronously and its TypeError
 * carries the full string (password included) in `input`, so the URL is validated here first and
 * every failure is rethrown as a plain Error with a redacted message.
 */
export async function openMigrationConnection(url: string): Promise<Connection> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("The database URL is not a valid mysql:// URL");
  }
  if (parsed.protocol !== "mysql:") throw new Error("The database URL is not a valid mysql:// URL");
  try {
    return await createConnection(migrationConnectionOptions(url));
  } catch (error) {
    throw new Error(`Cannot connect to the database: ${safeErrorMessage(error, url)}`);
  }
}

/** `--baseline` exists only for a database where 001 was applied by hand. */
export function assertBaselineVersion(version: string) {
  if (version !== "001") throw new Error("--baseline accepts only 001 (the migration applied by hand before the runner existed)");
}

/** Puts the session in UTC so `DEFAULT CURRENT_TIMESTAMP(3)` on DATETIME(3) columns stores UTC. */
export async function setUtcSession(connection: Connection) {
  await connection.query("SET time_zone = '+00:00'");
}

const lockName = "arit_net_11_migrations";

async function ensureHistoryTable(connection: Connection) {
  await connection.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    version CHAR(3) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
    checksum CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    applied_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
}

async function readApplied(connection: Connection) {
  const [rows] = await connection.query<(RowDataPacket & AppliedMigration)[]>(
    "SELECT version, checksum FROM schema_migrations ORDER BY version",
  );
  return rows.map(({ version, checksum }) => ({ version, checksum }));
}

async function tableExists(connection: Connection, table: string) {
  const [rows] = await connection.query<RowDataPacket[]>(
    "SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?",
    [table],
  );
  return rows.length > 0;
}

async function withLock<T>(connection: Connection, run: () => Promise<T>) {
  const [[row]] = await connection.query<RowDataPacket[]>("SELECT GET_LOCK(?, 30) AS locked", [lockName]);
  if (Number(row?.locked) !== 1) throw new Error("Another migration run holds the lock; try again later");
  try {
    return await run();
  } finally {
    await connection.query("SELECT RELEASE_LOCK(?)", [lockName]);
  }
}

export interface RunOptions {
  dir?: string;
  /**
   * Record 001 as applied without running it. Only `001` is accepted, only while the history is
   * empty, and only when 001's tables exist (it was applied by hand before the runner existed).
   */
  baseline?: string;
  log?: (message: string) => void;
}

/** Applies pending migrations; returns the versions applied (empty = nothing to do). */
export async function runMigrations(connection: Connection, options: RunOptions = {}) {
  const { dir = migrationsDir, baseline, log = () => {} } = options;
  const files = listMigrationFiles(dir);

  return withLock(connection, async () => {
    await setUtcSession(connection);
    await ensureHistoryTable(connection);
    let applied = await readApplied(connection);

    if (baseline) {
      assertBaselineVersion(baseline);
      if (applied.length > 0) throw new Error("--baseline is only allowed while schema_migrations is empty");
      for (const table of ["registrations", "registration_participants"]) {
        if (!(await tableExists(connection, table))) {
          throw new Error(`--baseline 001 refused: table ${table} does not exist, so 001 was not applied`);
        }
      }
      const baselined = files.filter(({ version }) => version <= baseline);
      for (const file of baselined) {
        await connection.query("INSERT INTO schema_migrations (version, checksum) VALUES (?, ?)", [file.version, file.checksum]);
        log(`baselined ${file.name} (not executed)`);
      }
      applied = await readApplied(connection);
    } else if (applied.length === 0 && (await tableExists(connection, "registrations"))) {
      throw new Error(
        "Table registrations exists but schema_migrations is empty: 001 was applied by hand. " +
          "Check it matches db/migrations/001_registration.sql, then re-run with --baseline 001.",
      );
    }

    const pending = planMigrations(files, applied);
    for (const file of pending) {
      log(`applying ${file.name}`);
      // Whole file in one round trip (multipleStatements). DDL commits implicitly: see header.
      await connection.query(readSqlFile(path.join(dir, file.name)));
      await connection.query("INSERT INTO schema_migrations (version, checksum) VALUES (?, ?)", [file.version, file.checksum]);
    }
    if (pending.length === 0) log("schema is up to date");
    return pending.map(({ version }) => version);
  });
}

/** Runs the idempotent P0 seed (INSERT … ON DUPLICATE KEY UPDATE) after migrations. */
export async function runSeed(connection: Connection, file = seedFile) {
  await setUtcSession(connection);
  await connection.query(readSqlFile(file));
}
