/**
 * `npm run db:seed [-- --url <mysql-url>]` — runs db/seed/p0_arit_net_11.sql (idempotent).
 * Run `npm run db:migrate` first. Never prints the connection string.
 */
import type { Connection } from "mysql2/promise";
import { openMigrationConnection, runSeed, safeErrorMessage } from "../src/modules/db/migrations.ts";
import { databaseUrlFromArgs } from "./db-env.ts";

const url = databaseUrlFromArgs(process.argv.slice(2));
let connection: Connection | undefined;
try {
  connection = await openMigrationConnection(url);
  await runSeed(connection);
  console.log("[db:seed] done");
} catch (error) {
  console.error(`[db:seed] failed: ${safeErrorMessage(error, url)}`);
  process.exitCode = 1;
} finally {
  await connection?.end();
}
