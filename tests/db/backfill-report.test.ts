import { describe, expect, it } from "vitest";
import { backfillChecks, formatBackfillReport } from "@/modules/db/backfill-report";

describe("backfill report (design migration step 2 acceptance)", () => {
  it("checks registrations.event_id and the four participant links", () => {
    expect(backfillChecks.map(({ table, column }) => `${table}.${column}`)).toEqual([
      "registrations.event_id",
      "registration_participants.event_id",
      "registration_participants.university_id",
      "registration_participants.attendee_type_id",
      "registration_participants.diet_option_id",
    ]);
  });

  it("selects ids only, never personal data", () => {
    for (const { sql } of backfillChecks) {
      expect(sql).toMatch(/^SELECT id FROM \w+ WHERE \w+ IS NULL ORDER BY id$/);
    }
  });

  it("formats an all-clear report", () => {
    const lines = formatBackfillReport(backfillChecks.map((check) => ({ ...check, ids: [] })));
    expect(lines.at(-1)).toBe("all rows backfilled");
    expect(lines.every((line) => !line.includes("missing"))).toBe(true);
  });

  it("lists counts and at most 50 ids per check", () => {
    const ids = Array.from({ length: 60 }, (_, index) => String(index + 1));
    const lines = formatBackfillReport([{ ...backfillChecks[2], ids }, { ...backfillChecks[0], ids: [] }]);
    expect(lines[0]).toBe("registration_participants.university_id: 60 row(s) missing, ids 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50 …");
    expect(lines[1]).toBe("registrations.event_id: ok");
    expect(lines.at(-1)).toBe("60 row(s) need review");
  });
});
