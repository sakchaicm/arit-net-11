import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { eventTitle } from "@/config/public-site";
import { hostUniversityCode, universities, universityPrefix, universityShortPrefix } from "@/config/universities";
import { attendeeTypes, dietOptions, universityOptions } from "@/modules/registration/schema";

/**
 * The reference rows exist twice: migration 003 inserts them so it can backfill the existing
 * registrations, and the seed upserts them (the place to edit display text). Both must equal the
 * TypeScript config the registration form uses today.
 */
const root = path.resolve(__dirname, "../..");
const sources = {
  seed: readFileSync(path.join(root, "db/seed/p0_arit_net_11.sql"), "utf8"),
  "migration 003": readFileSync(path.join(root, "db/migrations/003_registration_event_link.sql"), "utf8"),
};

function insertInto(sql: string, table: string) {
  const chunk = sql.split(/INSERT INTO /).find((part) => part.startsWith(`${table} `) || part.startsWith(`${table}\n`));
  if (!chunk) throw new Error(`no INSERT INTO ${table}`);
  return chunk;
}

function parse(sql: string) {
  const event = insertInto(sql, "events").match(
    /VALUES\s*\('arit-net-11', 11, 'Asia\/Bangkok', '([A-Z]+)', '([^']+)'\)/,
  );
  const universityRows = [...insertInto(sql, "universities").matchAll(/\('([A-Z]+)', '([^']+)', '([^']+)'\)/g)].map(
    ([, code, name, shortName]) => ({ code, name, shortName }),
  );
  const eventUniversities = [
    ...insertInto(sql, "event_universities").matchAll(/SELECT '([A-Z]+)'(?: AS code)?, (\d+)(?: AS display_order)?, (TRUE|FALSE)/g),
  ].map(([, code, order, host]) => ({ code, order: Number(order), isHost: host === "TRUE" }));
  const options = (table: string) =>
    [...insertInto(sql, table).matchAll(/SELECT '([a-z_]+)'(?: AS code)?, '([^']+)'(?: AS label_th)?, (\d+)/g)]
      .map(([, value, label, order]) => ({ value, label, order: Number(order) }))
      .sort((a, b) => a.order - b.order)
      .map(({ value, label }) => ({ value, label }));

  return {
    event: event ? { status: event[1], title: event[2] } : null,
    universityRows,
    eventUniversities: eventUniversities.sort((a, b) => a.order - b.order),
    attendeeTypes: options("attendee_types"),
    dietOptions: options("diet_options"),
  };
}

describe.each(Object.entries(sources))("reference data in the %s", (_, sql) => {
  const data = parse(sql);

  it("creates the arit-net-11 event with the site's title and Asia/Bangkok timezone", () => {
    expect(data.event?.title).toBe(eventTitle);
  });

  it("lists the 9 universities and OTHER with the codes of src/config/universities.ts", () => {
    const expected = [
      ...universities.map(({ code, name }) => ({
        code,
        name: `${universityPrefix}${name}`,
        shortName: `${universityShortPrefix}${name}`,
      })),
      { code: "OTHER", name: "อื่น ๆ", shortName: "อื่น ๆ" },
    ];
    expect([...data.universityRows].sort((a, b) => a.code.localeCompare(b.code))).toEqual(
      expected.sort((a, b) => a.code.localeCompare(b.code)),
    );
  });

  it("orders the universities as the registration form does (Thai alphabetical, OTHER last), 1…10", () => {
    expect(data.eventUniversities.map(({ code }) => code)).toEqual(universityOptions.map(({ value }) => value));
    expect(data.eventUniversities.map(({ order }) => order)).toEqual(universityOptions.map((_, index) => index + 1));
    expect(data.eventUniversities.at(-1)?.code).toBe("OTHER");
  });

  it("marks only the host university as host", () => {
    expect(data.eventUniversities.filter(({ isHost }) => isHost).map(({ code }) => code)).toEqual([hostUniversityCode]);
  });

  it("uses the registration form's attendee types and diet options", () => {
    expect(data.attendeeTypes).toEqual(attendeeTypes.map(({ value, label }) => ({ value, label })));
    expect(data.dietOptions).toEqual(dietOptions.map(({ value, label }) => ({ value, label })));
  });
});
