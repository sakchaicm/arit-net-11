/**
 * MySQL-backed checks of migrations 001–003 and the P0 seed. Skipped unless TEST_DATABASE_URL
 * (env or .env.test.local) names a separate *test* database; see tests/helpers/db.ts.
 */
import { copyFileSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Connection, RowDataPacket } from "mysql2/promise";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { formatBackfillReport, readBackfillReport } from "@/modules/db/backfill-report";
import { migrationsDir, runMigrations } from "@/modules/db/migrations";
import { saveRegistration } from "@/modules/registration/repository";
import { connectTestDb, dropAllTables, hasTestDb, resetTestDb, safeTestDatabaseUrl } from "../helpers/db";

const longThaiName = "ณัฏฐ์ฐิตา ศรีสุวรรณ์ปัญญาวงศ์";

describe.skipIf(!hasTestDb)("P0 schema on MySQL (test database)", () => {
  let db: Connection;

  const rows = async <T extends RowDataPacket>(sql: string, values: unknown[] = []) =>
    (await db.query<T[]>(sql, values))[0];
  const eventId = async (slug = "arit-net-11") =>
    (await rows<RowDataPacket>("SELECT id FROM events WHERE slug = ?", [slug]))[0].id as number;

  beforeAll(async () => {
    await resetTestDb();
    db = await connectTestDb();
  }, 60_000);

  afterAll(async () => {
    await db?.end();
  });

  it("fresh migrate + seed gives 10 universities for the event, RMUTL host, OTHER last", async () => {
    const list = await rows<RowDataPacket>(
      `SELECT u.code, eu.is_host, eu.display_order FROM event_universities eu
       JOIN universities u ON u.id = eu.university_id
       WHERE eu.event_id = ? ORDER BY eu.display_order`,
      [await eventId()],
    );
    expect(list).toHaveLength(10);
    expect(list.filter((row) => row.is_host).map((row) => row.code)).toEqual(["RMUTL"]);
    expect(list.at(-1)?.code).toBe("OTHER");
    const [host] = await rows<RowDataPacket>("SELECT short_name_th FROM universities WHERE code = 'RMUTL'");
    expect(host.short_name_th).toBe("มทร.ล้านนา"); // seed overwrote 003's neutral label
  });

  it("stores the event in Asia/Bangkok with the site title", async () => {
    const [event] = await rows<RowDataPacket>("SELECT timezone, title_th FROM events WHERE slug = 'arit-net-11'");
    expect(event.timezone).toBe("Asia/Bangkok");
    expect(event.title_th).toContain("ครั้งที่ 11");
  });

  it("round-trips a long Thai name with stacked marks byte-for-byte", async () => {
    const id = await eventId();
    await db.query("INSERT INTO speakers (event_id, name_th) VALUES (?, ?)", [id, longThaiName]);
    const [row] = await rows<RowDataPacket>(
      "SELECT name_th, HEX(name_th) AS hex FROM speakers WHERE event_id = ? ORDER BY id DESC LIMIT 1",
      [id],
    );
    expect(row.name_th).toBe(longThaiName);
    expect(String(row.hex).toLowerCase()).toBe(Buffer.from(longThaiName, "utf8").toString("hex"));
  });

  it("rejects a program session whose day belongs to another event (composite FK)", async () => {
    const own = await eventId();
    await db.query("INSERT INTO events (slug, title_th) VALUES ('fk-other-event', 'อีกงานหนึ่ง')");
    const other = await eventId("fk-other-event");
    await db.query("INSERT INTO event_days (event_id, local_date) VALUES (?, '2027-01-20')", [other]);
    const [{ id: otherDay }] = await rows<RowDataPacket>("SELECT id FROM event_days WHERE event_id = ?", [other]);

    await expect(
      db.query(
        `INSERT INTO program_sessions (event_id, event_day_id, title_th, starts_at, ends_at)
         VALUES (?, ?, 'ช่วงข้ามงาน', '2027-01-20 02:00:00.000', '2027-01-20 03:00:00.000')`,
        [own, otherDay],
      ),
    ).rejects.toMatchObject({ code: "ER_NO_REFERENCED_ROW_2" });
  });

  it("re-running migrate is a no-op", async () => {
    const [before] = await rows<RowDataPacket>("SELECT COUNT(*) AS n FROM schema_migrations");
    await expect(runMigrations(db)).resolves.toEqual([]);
    const [after] = await rows<RowDataPacket>("SELECT COUNT(*) AS n FROM schema_migrations");
    expect(Number(after.n)).toBe(Number(before.n));
    expect(Number(after.n)).toBe(readdirSync(migrationsDir).filter((name) => name.endsWith(".sql")).length);
  });

  it("refuses to run when an applied migration file was changed", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "arit-migrations-"));
    for (const name of readdirSync(migrationsDir)) copyFileSync(path.join(migrationsDir, name), path.join(dir, name));
    writeFileSync(path.join(dir, "001_registration.sql"), "-- edited after apply\nSELECT 1;\n");
    await expect(runMigrations(db, { dir })).rejects.toThrow(/001_registration\.sql.*checksum/i);
  });

  it("existing saveRegistration still inserts after 003, and the rows get the event's event_id", async () => {
    const id = await eventId();
    const email = "migration-003@example.ac.th";
    const result = await saveRegistration(safeTestDatabaseUrl(), {
      requestKey: "0d7c8a52-6a51-4c8e-9a43-2f6f5b1e7c10",
      noticeVersion: "2026-12-v1",
      mode: "individual",
      coordinatorEmail: "",
      participants: [
        {
          prefix: "นางสาว",
          firstNameTh: "ณัฏฐ์ฐิตา",
          lastNameTh: "ศรีสุวรรณ์ปัญญาวงศ์",
          fullNameEn: "Natthita Srisuwanpanyawong",
          email,
          phone: "0812345678",
          universityCode: "RMUTL",
          organization: "สำนักวิทยบริการและเทคโนโลยีสารสนเทศ",
          position: "",
          attendeeType: "staff_member",
          diet: "normal",
          dietNote: "",
        },
      ],
      consent: { eventOps: true, sponsorShare: false },
      noticeAcknowledged: false,
    });
    expect(result.status).toBe("submitted");

    const [row] = await rows<RowDataPacket>(
      `SELECT r.event_id AS registration_event_id, p.event_id AS participant_event_id, p.first_name_th
       FROM registrations r JOIN registration_participants p ON p.registration_id = r.id
       WHERE p.email = ?`,
      [email],
    );
    expect(Number(row.registration_event_id)).toBe(Number(id));
    expect(Number(row.participant_event_id)).toBe(Number(id));
    expect(row.first_name_th).toBe("ณัฏฐ์ฐิตา");
  });
});

describe.skipIf(!hasTestDb)("migration 003 on a database that only had 001 (test database)", () => {
  let db: Connection;

  beforeAll(async () => {
    db = await connectTestDb();
    await dropAllTables(db);
    const only001 = mkdtempSync(path.join(tmpdir(), "arit-migrations-001-"));
    copyFileSync(path.join(migrationsDir, "001_registration.sql"), path.join(only001, "001_registration.sql"));
    await runMigrations(db, { dir: only001 });
    await db.query(
      `INSERT INTO registrations (id, public_id, request_key, request_hash, mode, coordinator_email, notice_version)
       VALUES (1, '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222',
               UNHEX(SHA2('legacy', 256)), 'group', 'coord@example.ac.th', '2026-12-v1')`,
    );
    await db.query(
      `INSERT INTO registration_participants
         (registration_id, name_prefix, first_name_th, last_name_th, full_name_en, email, phone,
          university_code, organization, attendee_type, diet)
       VALUES
         (1, 'นาย', 'สมชาย', 'ใจดี', 'Somchai Jaidee', 'a@example.ac.th', '0812345678', 'RMUTL', 'สำนักวิทยบริการ', 'staff_member', 'halal'),
         (1, 'นาง', 'สมหญิง', 'ใจงาม', 'Somying Jaingam', 'b@example.ac.th', '0812345679', 'OTHER', 'สถาบันภายนอก', 'guest', 'normal')`,
    );
    await runMigrations(db);
  }, 60_000);

  afterAll(async () => {
    await db?.end();
  });

  it("backfills event_id and master links and keeps the reference number and OTHER affiliation", async () => {
    const [[registration]] = await db.query<RowDataPacket[]>(
      "SELECT r.public_id, r.event_id, r.registration_source, e.slug FROM registrations r JOIN events e ON e.id = r.event_id",
    );
    expect(registration).toMatchObject({
      public_id: "11111111-1111-4111-8111-111111111111",
      registration_source: "WEB",
      slug: "arit-net-11",
    });

    const [participants] = await db.query<RowDataPacket[]>(
      `SELECT p.email, p.event_id, p.university_code, u.code AS university, p.organization, t.code AS type, d.code AS diet
       FROM registration_participants p
       JOIN universities u ON u.id = p.university_id
       JOIN attendee_types t ON t.id = p.attendee_type_id
       JOIN diet_options d ON d.id = p.diet_option_id
       ORDER BY p.email`,
    );
    expect(participants).toHaveLength(2);
    expect(participants.every((row) => Number(row.event_id) === Number(registration.event_id))).toBe(true);
    expect(participants.map(({ university, type, diet }) => ({ university, type, diet }))).toEqual([
      { university: "RMUTL", type: "staff_member", diet: "halal" },
      { university: "OTHER", type: "guest", diet: "normal" },
    ]);
    expect(participants[1]).toMatchObject({ university_code: "OTHER", organization: "สถาบันภายนอก" });
  });

  it("the step-2 backfill report finds no unlinked rows in the legacy fixture", async () => {
    const report = await readBackfillReport(db);
    expect(report.every(({ ids }) => ids.length === 0)).toBe(true);
    expect(formatBackfillReport(report).at(-1)).toBe("all rows backfilled");
  });
});
