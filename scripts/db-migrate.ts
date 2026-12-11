/**
 * `npm run db:migrate [-- --url <mysql-url>] [-- --baseline 001]`
 * Applies pending db/migrations/NNN_*.sql in order (see src/modules/db/migrations.ts).
 * Reads DATABASE_URL from the environment, `.env.local` or `.env` unless `--url` is given.
 * Never prints the connection string. Runs under plain Node 24 (type stripping), no build step.
 */
import { createConnection } from "mysql2/promise";
import { migrationConnectionOptions, runMigrations } from "../src/modules/db/migrations.ts";
import { databaseUrlFromArgs, optionValue } from "./db-env.ts";

const url = databaseUrlFromArgs(process.argv.slice(2));
const connection = await createConnection(migrationConnectionOptions(url)).catch((error: unknown) => {
  console.error(`[db:migrate] cannot connect: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
try {
  const applied = await runMigrations(connection, {
    baseline: optionValue(process.argv.slice(2), "--baseline"),
    log: (message) => console.log(`[db:migrate] ${message}`),
  });
  console.log(`[db:migrate] done, ${applied.length} migration(s) applied`);
} catch (error) {
  console.error(`[db:migrate] failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  await connection.end();
}
