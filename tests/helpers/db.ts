/**
 * Test-database helper. DB suites use `describe.skipIf(!hasTestDb)` so they skip cleanly when no
 * `TEST_DATABASE_URL` is configured (env var or `.env.test.local`).
 *
 * Safety: before connecting, the URL must name a database containing `test` and must not point at
 * the same host/port/database as any `DATABASE_URL` (process env, `.env`, `.env.local`). Error
 * messages never include the URL or its credentials.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";
import { createConnection, type Connection, type RowDataPacket } from "mysql2/promise";
import { migrationConnectionOptions, runMigrations, runSeed } from "@/modules/db/migrations";

const root = path.resolve(__dirname, "../..");

function readEnvFile(name: string): Record<string, string | undefined> {
  const file = path.join(root, name);
  return existsSync(file) ? parseEnv(readFileSync(file, "utf8")) : {};
}

function target(url: string) {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("TEST_DATABASE_URL is not a valid mysql:// URL");
  }
  return {
    host: parsed.hostname.toLowerCase().replace(/^localhost$/, "127.0.0.1"),
    port: parsed.port || "3306",
    database: decodeURIComponent(parsed.pathname.replace(/^\//, "")),
  };
}

/** Throws unless `testUrl` is a database named *test* that differs from every production URL. */
export function assertSafeTestDatabaseUrl(testUrl: string, productionUrls: (string | undefined)[]) {
  const test = target(testUrl);
  if (!test.database) throw new Error("TEST_DATABASE_URL has no database name");
  if (!test.database.toLowerCase().includes("test")) {
    throw new Error("Refusing to use TEST_DATABASE_URL: its database name must contain 'test'");
  }
  for (const url of productionUrls) {
    if (!url) continue;
    if (url === testUrl) throw new Error("Refusing to use TEST_DATABASE_URL: it equals DATABASE_URL");
    let production: ReturnType<typeof target>;
    try {
      production = target(url);
    } catch {
      continue;
    }
    if (production.host === test.host && production.port === test.port && production.database === test.database) {
      throw new Error("Refusing to use TEST_DATABASE_URL: same host, port and database as DATABASE_URL");
    }
  }
}

export const testDatabaseUrl = process.env.TEST_DATABASE_URL || readEnvFile(".env.test.local").TEST_DATABASE_URL || "";
export const hasTestDb = testDatabaseUrl !== "";

function productionUrls() {
  return [process.env.DATABASE_URL, readEnvFile(".env").DATABASE_URL, readEnvFile(".env.local").DATABASE_URL];
}

/** A checked URL for code under test that takes a URL (e.g. `saveRegistration`). */
export function safeTestDatabaseUrl() {
  if (!hasTestDb) throw new Error("TEST_DATABASE_URL is not set");
  assertSafeTestDatabaseUrl(testDatabaseUrl, productionUrls());
  return testDatabaseUrl;
}

/** Opens a multi-statement, UTC connection to the checked test database. */
export async function connectTestDb(): Promise<Connection> {
  return createConnection(migrationConnectionOptions(safeTestDatabaseUrl()));
}

/** Drops every table of the connected (already checked) test database. */
export async function dropAllTables(connection: Connection) {
  const [tables] = await connection.query<RowDataPacket[]>(
    "SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE'",
  );
  await connection.query("SET FOREIGN_KEY_CHECKS = 0");
  try {
    for (const { name } of tables) await connection.query(`DROP TABLE \`${String(name).replace(/`/g, "``")}\``);
  } finally {
    await connection.query("SET FOREIGN_KEY_CHECKS = 1");
  }
}

/** Drops every table in the test database, then runs all migrations from scratch and the seed. */
export async function resetTestDb() {
  const connection = await connectTestDb();
  try {
    await dropAllTables(connection);
    await runMigrations(connection);
    await runSeed(connection);
  } finally {
    await connection.end();
  }
}
