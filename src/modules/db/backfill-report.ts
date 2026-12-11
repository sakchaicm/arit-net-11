/**
 * Read-only report for design migration step 2: rows of the 001 tables that 003 could not link to
 * the event or to a master row (unknown code, or inserted after 003 by a writer that does not set
 * the id yet). Lists row ids only, never personal data. Step 3 must see zero before NOT NULL.
 * Plain-Node safe (no `@/` imports), used by `npm run db:report` and after `npm run db:migrate`.
 */
import type { Connection, RowDataPacket } from "mysql2/promise";

export interface BackfillCheck {
  table: "registrations" | "registration_participants";
  column: string;
  sql: string;
}

const check = (table: BackfillCheck["table"], column: string): BackfillCheck => ({
  table,
  column,
  sql: `SELECT id FROM ${table} WHERE ${column} IS NULL ORDER BY id`,
});

export const backfillChecks: BackfillCheck[] = [
  check("registrations", "event_id"),
  check("registration_participants", "event_id"),
  check("registration_participants", "university_id"),
  check("registration_participants", "attendee_type_id"),
  check("registration_participants", "diet_option_id"),
];

export interface BackfillResult extends BackfillCheck {
  ids: string[];
}

const maxListedIds = 50;

export function formatBackfillReport(results: BackfillResult[]) {
  const lines = results.map(({ table, column, ids }) =>
    ids.length === 0
      ? `${table}.${column}: ok`
      : `${table}.${column}: ${ids.length} row(s) missing, ids ${ids.slice(0, maxListedIds).join(", ")}${ids.length > maxListedIds ? " …" : ""}`,
  );
  const missing = results.reduce((total, { ids }) => total + ids.length, 0);
  lines.push(missing === 0 ? "all rows backfilled" : `${missing} row(s) need review`);
  return lines;
}

/** Runs every check; throws if migration 003's columns are not there yet. */
export async function readBackfillReport(connection: Connection): Promise<BackfillResult[]> {
  const [columns] = await connection.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS n FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = 'registration_participants' AND column_name = 'diet_option_id'`,
  );
  if (Number(columns[0]?.n) === 0) throw new Error("Migration 003 is not applied yet; run npm run db:migrate first");

  const results: BackfillResult[] = [];
  for (const item of backfillChecks) {
    const [rows] = await connection.query<RowDataPacket[]>(item.sql);
    results.push({ ...item, ids: rows.map((row) => String(row.id)) });
  }
  return results;
}
