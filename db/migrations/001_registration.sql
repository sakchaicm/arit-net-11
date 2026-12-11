CREATE TABLE registrations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  public_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
  request_key CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
  request_hash BINARY(32) NOT NULL,
  mode ENUM('individual', 'group') NOT NULL,
  coordinator_email VARCHAR(254) NOT NULL,
  notice_version VARCHAR(30) NOT NULL,
  status ENUM('SUBMITTED', 'CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'SUBMITTED',
  submitted_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE registration_participants (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  registration_id BIGINT UNSIGNED NOT NULL,
  name_prefix VARCHAR(20) NOT NULL,
  first_name_th VARCHAR(150) NOT NULL,
  last_name_th VARCHAR(150) NOT NULL,
  full_name_en VARCHAR(200) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone CHAR(10) CHARACTER SET ascii NOT NULL,
  university_code VARCHAR(10) NOT NULL,
  organization VARCHAR(255) NOT NULL,
  position_title VARCHAR(255),
  attendee_type VARCHAR(20) NOT NULL,
  diet ENUM('normal', 'vegetarian', 'halal', 'allergy') NOT NULL DEFAULT 'normal',
  diet_note VARCHAR(500),
  -- PDPA consent (individual mode only; group rows stay FALSE until each person confirms).
  consent_event_ops BOOLEAN NOT NULL DEFAULT FALSE,
  consent_sponsor_share BOOLEAN NOT NULL DEFAULT FALSE,
  consented_at TIMESTAMP(3) NULL,
  status ENUM('PENDING', 'CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  CONSTRAINT fk_participant_registration FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE,
  CONSTRAINT uq_registration_participant_email UNIQUE (registration_id, email),
  INDEX ix_participants_university (university_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
