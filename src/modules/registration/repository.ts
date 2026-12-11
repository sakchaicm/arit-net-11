import { createHash, randomUUID } from "node:crypto";
import { createPool, type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import type { RegistrationSubmission } from "@/modules/registration/schema";

let pool: Pool | undefined;

interface ExistingRegistration extends RowDataPacket {
  public_id: string;
  request_hash: Buffer;
}

function isDuplicateKey(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY";
}

export async function saveRegistration(databaseUrl: string, submission: RegistrationSubmission) {
  pool ??= createPool(databaseUrl);
  const { requestKey, mode, universityCode, noticeVersion, privacy, participants } = submission;
  const universityOther = universityCode === "OTHER" ? submission.universityOther : null;
  const coordinatorEmail = mode === "group" ? submission.coordinatorEmail.toLowerCase() : participants[0].email;
  const requestHash = createHash("sha256").update(JSON.stringify({
    mode, universityCode, universityOther, coordinatorEmail, noticeVersion, privacy, participants,
  })).digest();
  const publicId = randomUUID();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    let registration: ResultSetHeader;

    try {
      [registration] = await connection.execute<ResultSetHeader>(
        `INSERT INTO registrations
          (public_id, request_key, request_hash, mode, university_code, university_other, coordinator_email, notice_version)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [publicId, requestKey, requestHash, mode, universityCode, universityOther, coordinatorEmail, noticeVersion],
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
      participant.prefix || null,
      participant.firstName,
      participant.lastName,
      participant.firstNameEn || null,
      participant.lastNameEn || null,
      participant.email,
      participant.phone,
      participant.department,
      participant.position,
      participant.attendeeType || null,
      participant.diet,
      participant.diet === "allergy" ? participant.dietNote : null,
      participant.shirtSize || null,
      privacy.directory,
      privacy.sponsor,
    ]);

    const placeholders = rows.map(() => "(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").join(", ");
    await connection.execute(
      `INSERT INTO registration_participants
        (registration_id, name_prefix, first_name, last_name, first_name_en, last_name_en, email, phone,
         department, position_title, attendee_type, food_type, food_allergy, shirt_size, directory_consent, sponsor_consent)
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
