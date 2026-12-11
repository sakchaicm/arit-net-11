-- P0 QR passes (docs/architecture/ARIT-NET-11-DATABASE-DESIGN.md, "P0 บัตร QR / P1 เช็กอิน" and
-- "QR เช็กอิน บูธ และคะแนน" rule 1; columns per ARIT-NET-11-DATABASE-DICTIONARY.md).
--
-- The QR content is a random opaque token; only its SHA-256 digest is stored. A participant may have
-- many passes over time (reissue revokes the old one); current_qr_passes names the one in force.
--
-- participant FK: registration_participants has no UNIQUE (event_id, id) yet (migration 003 leaves
-- that for design step 3), so a composite (event_id, participant_id) FK cannot be declared here.
-- The nearest valid keys are used: participant_id -> registration_participants(id) and
-- event_id -> events(id). Until step 3 the app (issueQrPass) is what keeps both in the same event;
-- when step 3 adds UNIQUE (event_id, id), replace fk_qr_passes_participant with the composite FK.
-- DDL commits implicitly: this file is not atomic (see src/modules/db/migrations.ts).

CREATE TABLE qr_passes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  participant_id BIGINT UNSIGNED NOT NULL,
  -- SHA-256 of the raw token (32 bytes, compared byte-for-byte).
  token_digest BINARY(32) NOT NULL,
  -- Human-typable fallback, e.g. AN11-7K4M.
  pass_code CHAR(9) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  issued_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  -- NULL = does not expire.
  expires_at DATETIME(3) NULL,
  revoked_at DATETIME(3) NULL,
  CONSTRAINT uq_qr_passes_token_digest UNIQUE (token_digest),
  CONSTRAINT uq_qr_passes_event_pass_code UNIQUE (event_id, pass_code),
  -- Target of the composite FK from current_qr_passes (keeps a pointer on its own participant's pass).
  CONSTRAINT uq_qr_passes_event_participant_id UNIQUE (event_id, participant_id, id),
  CONSTRAINT fk_qr_passes_event FOREIGN KEY (event_id) REFERENCES events (id),
  CONSTRAINT fk_qr_passes_participant FOREIGN KEY (participant_id) REFERENCES registration_participants (id),
  INDEX ix_qr_passes_participant (participant_id, issued_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE current_qr_passes (
  event_id BIGINT UNSIGNED NOT NULL,
  participant_id BIGINT UNSIGNED NOT NULL,
  qr_pass_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (event_id, participant_id),
  CONSTRAINT fk_current_qr_passes_pass
    FOREIGN KEY (event_id, participant_id, qr_pass_id) REFERENCES qr_passes (event_id, participant_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
