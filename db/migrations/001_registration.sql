CREATE TABLE registrations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  public_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
  request_key CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
  request_hash BINARY(32) NOT NULL,
  mode ENUM('individual', 'group') NOT NULL,
  university_code VARCHAR(10) NOT NULL,
  university_other VARCHAR(200),
  coordinator_email VARCHAR(254) NOT NULL,
  notice_version VARCHAR(30) NOT NULL,
  status ENUM('SUBMITTED', 'CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'SUBMITTED',
  submitted_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX ix_registrations_university (university_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE registration_participants (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  registration_id BIGINT UNSIGNED NOT NULL,
  name_prefix VARCHAR(50),
  first_name VARCHAR(150) NOT NULL,
  last_name VARCHAR(150) NOT NULL,
  first_name_en VARCHAR(150),
  last_name_en VARCHAR(150),
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  department VARCHAR(255) NOT NULL,
  position_title VARCHAR(255) NOT NULL,
  attendee_type VARCHAR(20),
  food_type VARCHAR(20) NOT NULL,
  food_allergy VARCHAR(500),
  shirt_size VARCHAR(4),
  directory_consent BOOLEAN NOT NULL DEFAULT FALSE,
  sponsor_consent BOOLEAN NOT NULL DEFAULT FALSE,
  status ENUM('PENDING', 'CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  CONSTRAINT fk_participant_registration FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE,
  CONSTRAINT uq_registration_participant_email UNIQUE (registration_id, email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
