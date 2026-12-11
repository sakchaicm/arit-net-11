/**
 * `npm run db:migrate [-- --url <mysql-url>] [-- --baseline 001]`
 * Applies pending db/migrations/NNN_*.sql in order (see src/modules/db/migrations.ts), then prints
 * the step-2 backfill report once migration 003 exists. Reads DATABASE_URL from the environment,
 * `.env.local` or `.env` unless `--url` is given. Never prints the connection string.
 * Runs under plain Node 24 (type stripping), no build step.
 */
import type { Connection } from "mysql2/promise";
import { formatBackfillReport, readBackfillReport } from "../src/modules/db/backfill-report.ts";
import { openMigrationConnection, runMigrations, safeErrorMessage } from "../src/modules/db/migrations.ts";
import { databaseUrlFromArgs, optionValue } from "./db-env.ts";

const args = process.argv.slice(2);
const url = databaseUrlFromArgs(args);
let connection: Connection | undefined;
try {
  connection = await openMigrationConnection(url);
  const applied = await runMigrations(connection, {
    baseline: optionValue(args, "--baseline"),
    log: (message) => console.log(`[db:migrate] ${message}`),
  });
  console.log(`[db:migrate] done, ${applied.length} migration(s) applied`);
  const report = await readBackfillReport(connection).catch(() => null);
  if (report) for (const line of formatBackfillReport(report)) console.log(`[db:migrate] backfill: ${line}`);
} catch (error) {
  console.error(`[db:migrate] failed: ${safeErrorMessage(error, url)}`);
  process.exitCode = 1;
} finally {
  await connection?.end();
}
