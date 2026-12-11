/**
 * `npm run db:seed [-- --url <mysql-url>]` — runs db/seed/p0_arit_net_11.sql (idempotent).
 * Run `npm run db:migrate` first. Never prints the connection string.
 */
import { createConnection } from "mysql2/promise";
import { migrationConnectionOptions, runSeed } from "../src/modules/db/migrations.ts";
import { databaseUrlFromArgs } from "./db-env.ts";

const url = databaseUrlFromArgs(process.argv.slice(2));
const connection = await createConnection(migrationConnectionOptions(url)).catch((error: unknown) => {
  console.error(`[db:seed] cannot connect: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
try {
  await runSeed(connection);
  console.log("[db:seed] done");
} catch (error) {
  console.error(`[db:seed] failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  await connection.end();
}
