import type { Connection, Pool, PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { generatePassCode, normalisePassCode } from "@/modules/qr/pass-code";
import { digestQrToken, generateQrToken, isWellFormedQrToken } from "@/modules/qr/token";

/** A pool (preferred) or a single connection. Times are compared in UTC. */
export type QrDb = Pool | Connection;

export type QrResolveFailure = "malformed" | "not_found" | "revoked" | "expired" | "not_current";
export type QrResolveResult =
  | { ok: true; participantId: string; qrPassId: string }
  | { ok: false; reason: QrResolveFailure };

export interface IssuedQrPass {
  token: string;
  passCode: string;
  qrPassId: string;
}

/** The participant does not exist or belongs to a different event than the one given. */
export class ParticipantNotInEventError extends Error {
  constructor() {
    super("Participant not found in this event");
    this.name = "ParticipantNotInEventError";
  }
}

function isDuplicateKey(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY";
}

async function inTransaction<T>(db: QrDb, work: (connection: Connection) => Promise<T>): Promise<T> {
  const pooled = "getConnection" in db ? await (db as Pool).getConnection() : undefined;
  const connection: Connection | PoolConnection = pooled ?? (db as Connection);
  try {
    await connection.beginTransaction();
    try {
      const result = await work(connection);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    }
  } finally {
    pooled?.release();
  }
}

/**
 * Issues a new pass for a participant in one transaction: locks the participant row (so concurrent
 * issues serialise), revokes the pass in force, inserts the new one and repoints current_qr_passes.
 * Throws ParticipantNotInEventError if the participant does not exist in `eventId`. `expiresAt` is optional (default: never expires).
 */
export async function issueQrPass(
  db: QrDb,
  { eventId, participantId, expiresAt }: { eventId: string; participantId: string; expiresAt?: Date },
): Promise<IssuedQrPass> {
  return inTransaction(db, async (connection) => {
    const [participants] = await connection.query<RowDataPacket[]>(
      "SELECT id FROM registration_participants WHERE id = ? AND event_id = ? FOR UPDATE",
      [participantId, eventId],
    );
    if (participants.length === 0) throw new ParticipantNotInEventError();

    await connection.query(
      `UPDATE qr_passes SET revoked_at = UTC_TIMESTAMP(3)
       WHERE event_id = ? AND participant_id = ? AND revoked_at IS NULL`,
      [eventId, participantId],
    );

    for (let attempt = 0; ; attempt += 1) {
      const token = generateQrToken();
      const passCode = generatePassCode();
      try {
        const [result] = await connection.query<ResultSetHeader>(
          `INSERT INTO qr_passes (event_id, participant_id, token_digest, pass_code, issued_at, expires_at)
           VALUES (?, ?, ?, ?, UTC_TIMESTAMP(3), ?)`,
          [eventId, participantId, digestQrToken(token), passCode, expiresAt ?? null],
        );
        const qrPassId = String(result.insertId);
        await connection.query(
          `INSERT INTO current_qr_passes (event_id, participant_id, qr_pass_id) VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE qr_pass_id = VALUES(qr_pass_id)`,
          [eventId, participantId, qrPassId],
        );
        return { token, passCode, qrPassId };
      } catch (error) {
        // One retry on a pass_code collision (the 32^4 space is small); the digest cannot collide.
        if (attempt === 0 && isDuplicateKey(error)) continue;
        throw error;
      }
    }
  });
}

interface PassRow extends RowDataPacket {
  id: string | number;
  participant_id: string | number;
  revoked: number;
  expired: number;
  current_pass_id: string | number | null;
}

async function resolveBy(db: QrDb, column: "token_digest" | "pass_code", eventId: string, value: Buffer | string) {
  const [rows] = await db.query<PassRow[]>(
    `SELECT p.id, p.participant_id,
            p.revoked_at IS NOT NULL AS revoked,
            (p.expires_at IS NOT NULL AND p.expires_at <= UTC_TIMESTAMP(3)) AS expired,
            c.qr_pass_id AS current_pass_id
     FROM qr_passes p
     LEFT JOIN current_qr_passes c ON c.event_id = p.event_id AND c.participant_id = p.participant_id
     WHERE p.event_id = ? AND p.${column} = ?`,
    [eventId, value],
  );
  const row = rows[0];
  if (!row) return { ok: false, reason: "not_found" } as const;
  if (row.revoked) return { ok: false, reason: "revoked" } as const;
  if (row.expired) return { ok: false, reason: "expired" } as const;
  if (row.current_pass_id === null || String(row.current_pass_id) !== String(row.id)) {
    return { ok: false, reason: "not_current" } as const;
  }
  return { ok: true, participantId: String(row.participant_id), qrPassId: String(row.id) } as const;
}

/** Resolves a scanned token within one event. Bad input yields `malformed`; never throws for it. */
export async function resolveQrToken(db: QrDb, eventId: string, token: string): Promise<QrResolveResult> {
  if (!isWellFormedQrToken(token)) return { ok: false, reason: "malformed" };
  return resolveBy(db, "token_digest", eventId, digestQrToken(token));
}

/** Manual lookup by the typed pass code (case-insensitive, trimmed). */
export async function findByPassCode(db: QrDb, eventId: string, passCode: string): Promise<QrResolveResult> {
  const code = normalisePassCode(passCode);
  if (!code) return { ok: false, reason: "malformed" };
  return resolveBy(db, "pass_code", eventId, code);
}
