/** MySQL-backed QR pass checks. Skipped unless a separate *test* database is configured (tests/helpers/db.ts). */
import { createPool, type Pool, type RowDataPacket } from "mysql2/promise";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { migrationConnectionOptions } from "@/modules/db/migrations";
import { findByPassCode, issueQrPass, ParticipantNotInEventError, resolveQrToken } from "@/modules/qr/repository";
import { generateQrToken } from "@/modules/qr/token";
import { hasTestDb, resetTestDb, safeTestDatabaseUrl } from "../helpers/db";

describe.skipIf(!hasTestDb)("QR passes on MySQL (test database)", () => {
  let db: Pool;
  let eventId: string;
  let otherEventId: string;
  let counter = 0;

  const rows = async <T extends RowDataPacket>(sql: string, values: unknown[] = []) => (await db.query<T[]>(sql, values))[0];

  async function newParticipant() {
    counter += 1;
    const n = String(counter).padStart(12, "0");
    const [reg] = await db.query<import("mysql2/promise").ResultSetHeader>(
      `INSERT INTO registrations (public_id, request_key, request_hash, mode, coordinator_email, notice_version)
       VALUES (UUID(), UUID(), UNHEX(SHA2(?, 256)), 'individual', ?, 'v1')`,
      [n, `qr${n}@example.ac.th`],
    );
    const [person] = await db.query<import("mysql2/promise").ResultSetHeader>(
      `INSERT INTO registration_participants
         (registration_id, name_prefix, first_name_th, last_name_th, full_name_en, email, phone,
          university_code, organization, attendee_type, diet)
       VALUES (?, 'นาย', 'ทดสอบ', 'คิวอาร์', 'Test Qr', ?, '0812345678', 'RMUTL', 'org', 'staff_member', 'normal')`,
      [reg.insertId, `qr${n}@example.ac.th`],
    );
    return String(person.insertId);
  }

  beforeAll(async () => {
    await resetTestDb();
    db = createPool({ ...migrationConnectionOptions(safeTestDatabaseUrl()), multipleStatements: false, connectionLimit: 8 });
    eventId = String((await rows("SELECT id FROM events WHERE slug = 'arit-net-11'"))[0].id);
    await db.query("INSERT INTO events (slug, title_th) VALUES ('qr-other-event', 'อีกงาน')");
    otherEventId = String((await rows("SELECT id FROM events WHERE slug = 'qr-other-event'"))[0].id);
  }, 60_000);

  afterAll(async () => {
    await db?.end();
  });

  it("issue then resolve ok; manual lookup works", async () => {
    const participantId = await newParticipant();
    const pass = await issueQrPass(db, { eventId, participantId });
    expect(await resolveQrToken(db, eventId, pass.token)).toEqual({ ok: true, participantId, qrPassId: pass.qrPassId });
    expect(await findByPassCode(db, eventId, pass.passCode.toLowerCase())).toEqual({
      ok: true,
      participantId,
      qrPassId: pass.qrPassId,
    });
  });

  it("reissue revokes the old token and repoints current_qr_passes", async () => {
    const participantId = await newParticipant();
    const first = await issueQrPass(db, { eventId, participantId });
    const second = await issueQrPass(db, { eventId, participantId });
    expect(await resolveQrToken(db, eventId, first.token)).toEqual({ ok: false, reason: "revoked" });
    expect(await resolveQrToken(db, eventId, second.token)).toMatchObject({ ok: true });
    const [current] = await rows("SELECT qr_pass_id FROM current_qr_passes WHERE event_id = ? AND participant_id = ?", [
      eventId,
      participantId,
    ]);
    expect(String(current.qr_pass_id)).toBe(second.qrPassId);
  });

  it("expired, unknown, malformed and other-event tokens", async () => {
    const participantId = await newParticipant();
    const pass = await issueQrPass(db, { eventId, participantId });
    expect(await resolveQrToken(db, otherEventId, pass.token)).toEqual({ ok: false, reason: "not_found" });
    expect(await resolveQrToken(db, eventId, generateQrToken())).toEqual({ ok: false, reason: "not_found" });
    expect(await resolveQrToken(db, eventId, "hello")).toEqual({ ok: false, reason: "malformed" });
    await db.query("UPDATE qr_passes SET expires_at = UTC_TIMESTAMP(3) - INTERVAL 1 MINUTE WHERE id = ?", [pass.qrPassId]);
    expect(await resolveQrToken(db, eventId, pass.token)).toEqual({ ok: false, reason: "expired" });
  });

  it("a pass that is not the current one reports not_current", async () => {
    const participantId = await newParticipant();
    const first = await issueQrPass(db, { eventId, participantId });
    const second = await issueQrPass(db, { eventId, participantId });
    await db.query("UPDATE qr_passes SET revoked_at = NULL WHERE id = ?", [first.qrPassId]);
    expect(await resolveQrToken(db, eventId, first.token)).toEqual({ ok: false, reason: "not_current" });
    expect(second.qrPassId).not.toBe(first.qrPassId);
  });

  it("rejects issuing for a participant of another event and writes nothing", async () => {
    const participantId = await newParticipant();
    await expect(issueQrPass(db, { eventId: otherEventId, participantId })).rejects.toBeInstanceOf(
      ParticipantNotInEventError,
    );
    await expect(issueQrPass(db, { eventId, participantId: "999999999" })).rejects.toBeInstanceOf(
      ParticipantNotInEventError,
    );
    expect(await rows("SELECT id FROM qr_passes WHERE participant_id = ?", [participantId])).toHaveLength(0);
    expect(await rows("SELECT 1 FROM current_qr_passes WHERE participant_id = ?", [participantId])).toHaveLength(0);
  });

  it("concurrent issues leave exactly one current, non-revoked pass", async () => {
    const participantId = await newParticipant();
    await Promise.all([issueQrPass(db, { eventId, participantId }), issueQrPass(db, { eventId, participantId })]);
    const live = await rows("SELECT id FROM qr_passes WHERE participant_id = ? AND revoked_at IS NULL", [participantId]);
    const current = await rows("SELECT qr_pass_id FROM current_qr_passes WHERE participant_id = ?", [participantId]);
    expect(live).toHaveLength(1);
    expect(current).toHaveLength(1);
    expect(String(current[0].qr_pass_id)).toBe(String(live[0].id));
  });
});
