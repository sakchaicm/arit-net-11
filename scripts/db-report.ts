/**
 * `npm run db:report [-- --url <mysql-url>]` — read-only step-2 backfill report: ids of
 * registrations/participants still missing event_id or a master link. Exit code 2 when any row
 * needs review. Never prints the connection string or personal data.
 */
import type { Connection } from "mysql2/promise";
import { formatBackfillReport, readBackfillReport } from "../src/modules/db/backfill-report.ts";
import { openMigrationConnection, safeErrorMessage } from "../src/modules/db/migrations.ts";
import { databaseUrlFromArgs } from "./db-env.ts";

const url = databaseUrlFromArgs(process.argv.slice(2));
let connection: Connection | undefined;
try {
  connection = await openMigrationConnection(url);
  const report = await readBackfillReport(connection);
  for (const line of formatBackfillReport(report)) console.log(`[db:report] ${line}`);
  if (report.some(({ ids }) => ids.length > 0)) process.exitCode = 2;
} catch (error) {
  console.error(`[db:report] failed: ${safeErrorMessage(error, url)}`);
  process.exitCode = 1;
} finally {
  await connection?.end();
}
