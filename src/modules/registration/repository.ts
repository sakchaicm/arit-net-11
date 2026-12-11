import { createHash, randomUUID } from "node:crypto";
import { createPool, type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import type { RegistrationSubmission } from "@/modules/registration/schema";

let pool: Pool | undefined;

interface ExistingRegistration extends RowDataPacket {
  public_id: string;
  request_hash: Buffer;
}

interface RegistrationStatusRow extends RowDataPacket {
  status: "SUBMITTED" | "CONFIRMED" | "CANCELLED";
  total: number | string;
  confirmed: number | string;
}

export async function readRegistrationStatus(databaseUrl: string, reference: string, coordinatorEmail: string) {
  pool ??= createPool(databaseUrl);
  const [[row]] = await pool.execute<RegistrationStatusRow[]>(
    `SELECT r.status, COUNT(p.id) AS total,
            COUNT(CASE WHEN p.status = 'CONFIRMED' THEN 1 END) AS confirmed
     FROM registrations r
     LEFT JOIN registration_participants p ON p.registration_id = r.id
     WHERE r.public_id = ? AND CAST(r.coordinator_email AS BINARY) = CAST(? AS BINARY)
     GROUP BY r.id, r.status`,
    [reference, coordinatorEmail],
  );

  return row ? { status: row.status, total: Number(row.total), confirmed: Number(row.confirmed) } : null;
}

function isDuplicateKey(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY";
}

export async function saveRegistration(databaseUrl: string, submission: RegistrationSubmission) {
  pool ??= createPool(databaseUrl);
  const { requestKey, mode, noticeVersion, consent, participants } = submission;
  const coordinatorEmail = mode === "group" ? submission.coordinatorEmail.trim().toLowerCase() : participants[0].email;
  // Group registration never records consent on someone else's behalf.
  const consentEventOps = mode === "individual" && consent.eventOps;
  const consentSponsorShare = mode === "individual" && consent.sponsorShare;
  const requestHash = createHash("sha256")
    .update(JSON.stringify({ mode, coordinatorEmail, noticeVersion, consent, participants }))
    .digest();
  const publicId = randomUUID();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    let registration: ResultSetHeader;

    try {
      [registration] = await connection.execute<ResultSetHeader>(
        `INSERT INTO registrations
          (public_id, request_key, request_hash, mode, coordinator_email, notice_version)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [publicId, requestKey, requestHash, mode, coordinatorEmail, noticeVersion],
      );
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;

      const [[existing]] = await connection.execute<ExistingRegistration[]>(
        "SELECT public_id, request_hash FROM registrations WHERE request_key = ?",
        [requestKey],
      );
      if (!existing) throw error;
      await connection.rollback();
      return existing.request_hash.equals(requestHash)
        ? { status: "submitted" as const, reference: existing.public_id }
        : { status: "conflict" as const };
    }

    const rows = participants.map((participant) => [
      registration.insertId,
      participant.prefix,
      participant.firstNameTh,
      participant.lastNameTh,
      participant.fullNameEn,
      participant.email,
      participant.phone,
      participant.universityCode,
      participant.organization,
      participant.position || null,
      participant.attendeeType,
      participant.diet,
      participant.diet === "allergy" ? participant.dietNote : null,
      consentEventOps,
      consentSponsorShare,
      consentEventOps ? new Date() : null,
    ]);

    const placeholders = rows.map(() => "(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").join(", ");
    await connection.execute(
      `INSERT INTO registration_participants
        (registration_id, name_prefix, first_name_th, last_name_th, full_name_en, email, phone,
         university_code, organization, position_title, attendee_type, diet, diet_note,
         consent_event_ops, consent_sponsor_share, consented_at)
       VALUES ${placeholders}`,
      rows.flat(),
    );
    await connection.commit();
    return { status: "submitted" as const, reference: publicId };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
