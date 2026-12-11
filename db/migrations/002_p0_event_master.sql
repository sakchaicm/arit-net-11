-- P0 event, public-site and form-option master tables
-- (docs/architecture/ARIT-NET-11-DATABASE-DESIGN.md, "P0 งานและเว็บสาธารณะ" and
-- "P0 มหาวิทยาลัยและตัวเลือกฟอร์ม"; columns per ARIT-NET-11-DATABASE-DICTIONARY.md).
--
-- Rules used throughout:
-- * BIGINT UNSIGNED internal ids; utf8mb4 text; codes/slugs/keys are ASCII with a binary collation.
-- * Times are UTC DATETIME(3) (connections run with time_zone '+00:00'); event days are DATE in the
--   event's timezone (Asia/Bangkok).
-- * Event-scoped tables have UNIQUE(event_id, id) and reference each other with composite
--   (event_id, x_id) foreign keys so a row can never point into another event.
-- * Foreign keys are RESTRICT (MySQL default); nothing here cascades.
-- DDL commits implicitly: this file is not atomic (see src/modules/db/migrations.ts).

CREATE TABLE events (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  edition_number SMALLINT UNSIGNED NULL,
  timezone VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'Asia/Bangkok',
  status ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  title_th VARCHAR(255) NOT NULL,
  -- Event start/end (UTC); NULL until announced. Registration window lives in the P0 policy tables.
  starts_at DATETIME(3) NULL,
  ends_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  CONSTRAINT uq_events_slug UNIQUE (slug),
  CONSTRAINT ck_events_time_range CHECK (starts_at IS NULL OR ends_at IS NULL OR starts_at < ends_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE event_days (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  local_date DATE NOT NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT uq_event_days_event_date UNIQUE (event_id, local_date),
  CONSTRAINT uq_event_days_event_id UNIQUE (event_id, id),
  CONSTRAINT fk_event_days_event FOREIGN KEY (event_id) REFERENCES events (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE venues (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  name_th VARCHAR(255) NOT NULL,
  address_th VARCHAR(500) NULL,
  map_url VARCHAR(2048) NULL,
  map_image_url VARCHAR(2048) NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('DRAFT', 'PUBLISHED') NOT NULL DEFAULT 'DRAFT',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  CONSTRAINT uq_venues_event_id UNIQUE (event_id, id),
  CONSTRAINT fk_venues_event FOREIGN KEY (event_id) REFERENCES events (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE event_rooms (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  venue_id BIGINT UNSIGNED NOT NULL,
  code VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  name_th VARCHAR(255) NOT NULL,
  floor VARCHAR(50) NULL,
  capacity INT UNSIGNED NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT uq_event_rooms_venue_code UNIQUE (event_id, venue_id, code),
  CONSTRAINT uq_event_rooms_event_id UNIQUE (event_id, id),
  CONSTRAINT fk_event_rooms_venue FOREIGN KEY (event_id, venue_id) REFERENCES venues (event_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE venue_travel_options (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  venue_id BIGINT UNSIGNED NOT NULL,
  -- e.g. car, public_transport, plane
  travel_mode VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  label_th VARCHAR(255) NOT NULL,
  description_th TEXT NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('DRAFT', 'PUBLISHED') NOT NULL DEFAULT 'DRAFT',
  CONSTRAINT uq_venue_travel_options_event_id UNIQUE (event_id, id),
  CONSTRAINT fk_venue_travel_options_venue FOREIGN KEY (event_id, venue_id) REFERENCES venues (event_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE hotels (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  name_th VARCHAR(255) NOT NULL,
  detail_th VARCHAR(500) NULL,
  booking_url VARCHAR(2048) NULL,
  -- Distance to the venue in kilometres.
  distance_km DECIMAL(6, 2) NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('DRAFT', 'PUBLISHED') NOT NULL DEFAULT 'DRAFT',
  CONSTRAINT uq_hotels_event_id UNIQUE (event_id, id),
  CONSTRAINT fk_hotels_event FOREIGN KEY (event_id) REFERENCES events (id),
  INDEX ix_hotels_event_order (event_id, status, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE speakers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  name_th VARCHAR(255) NOT NULL,
  position_title VARCHAR(255) NULL,
  affiliation VARCHAR(255) NULL,
  photo_url VARCHAR(2048) NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('DRAFT', 'PUBLISHED') NOT NULL DEFAULT 'DRAFT',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  CONSTRAINT uq_speakers_event_id UNIQUE (event_id, id),
  CONSTRAINT fk_speakers_event FOREIGN KEY (event_id) REFERENCES events (id),
  INDEX ix_speakers_event_order (event_id, status, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE program_sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  event_day_id BIGINT UNSIGNED NOT NULL,
  room_id BIGINT UNSIGNED NULL,
  title_th VARCHAR(255) NOT NULL,
  description_th TEXT NULL,
  starts_at DATETIME(3) NOT NULL,
  ends_at DATETIME(3) NOT NULL,
  status ENUM('DRAFT', 'PUBLISHED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  CONSTRAINT uq_program_sessions_event_id UNIQUE (event_id, id),
  -- The session's day and room must belong to the same event (composite FKs).
  -- "Session falls inside its day in the event timezone" is checked by the app before publishing.
  CONSTRAINT fk_program_sessions_day FOREIGN KEY (event_id, event_day_id) REFERENCES event_days (event_id, id),
  CONSTRAINT fk_program_sessions_room FOREIGN KEY (event_id, room_id) REFERENCES event_rooms (event_id, id),
  CONSTRAINT ck_program_sessions_time_range CHECK (starts_at < ends_at),
  INDEX ix_program_sessions_day_start (event_id, event_day_id, starts_at, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE program_session_speakers (
  event_id BIGINT UNSIGNED NOT NULL,
  program_session_id BIGINT UNSIGNED NOT NULL,
  speaker_id BIGINT UNSIGNED NOT NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (event_id, program_session_id, speaker_id),
  CONSTRAINT fk_program_session_speakers_session
    FOREIGN KEY (event_id, program_session_id) REFERENCES program_sessions (event_id, id),
  CONSTRAINT fk_program_session_speakers_speaker
    FOREIGN KEY (event_id, speaker_id) REFERENCES speakers (event_id, id),
  INDEX ix_program_session_speakers_speaker (event_id, speaker_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE event_content (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  page_key VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  section_key VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  locale VARCHAR(10) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'th',
  revision INT UNSIGNED NOT NULL,
  status ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  body JSON NOT NULL,
  published_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CONSTRAINT uq_event_content_revision UNIQUE (event_id, page_key, section_key, locale, revision),
  CONSTRAINT uq_event_content_event_id UNIQUE (event_id, id),
  CONSTRAINT fk_event_content_event FOREIGN KEY (event_id) REFERENCES events (id),
  -- Readers take the latest PUBLISHED revision per (page, section, locale).
  INDEX ix_event_content_published (event_id, page_key, locale, status, revision)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE event_contacts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  -- e.g. email, phone, line, facebook
  contact_type VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  label_th VARCHAR(255) NOT NULL,
  value VARCHAR(500) NOT NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('DRAFT', 'PUBLISHED') NOT NULL DEFAULT 'DRAFT',
  CONSTRAINT uq_event_contacts_event_id UNIQUE (event_id, id),
  CONSTRAINT fk_event_contacts_event FOREIGN KEY (event_id) REFERENCES events (id),
  INDEX ix_event_contacts_event_order (event_id, status, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Universities are global (code unique across the system); the per-event list, host and order
-- live in event_universities. OTHER means "affiliation typed by the participant".
CREATE TABLE universities (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  name_th VARCHAR(255) NOT NULL,
  short_name_th VARCHAR(100) NOT NULL,
  CONSTRAINT uq_universities_code UNIQUE (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE event_universities (
  event_id BIGINT UNSIGNED NOT NULL,
  university_id BIGINT UNSIGNED NOT NULL,
  is_host BOOLEAN NOT NULL DEFAULT FALSE,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (event_id, university_id),
  CONSTRAINT fk_event_universities_event FOREIGN KEY (event_id) REFERENCES events (id),
  CONSTRAINT fk_event_universities_university FOREIGN KEY (university_id) REFERENCES universities (id),
  INDEX ix_event_universities_order (event_id, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE attendee_types (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  code VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  label_th VARCHAR(100) NOT NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_attendee_types_event_code UNIQUE (event_id, code),
  CONSTRAINT uq_attendee_types_event_id UNIQUE (event_id, id),
  CONSTRAINT fk_attendee_types_event FOREIGN KEY (event_id) REFERENCES events (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE diet_options (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  code VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  label_th VARCHAR(100) NOT NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_diet_options_event_code UNIQUE (event_id, code),
  CONSTRAINT uq_diet_options_event_id UNIQUE (event_id, id),
  CONSTRAINT fk_diet_options_event FOREIGN KEY (event_id) REFERENCES events (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE shirt_sizes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  code VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  label_th VARCHAR(100) NOT NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_shirt_sizes_event_code UNIQUE (event_id, code),
  CONSTRAINT uq_shirt_sizes_event_id UNIQUE (event_id, id),
  CONSTRAINT fk_shirt_sizes_event FOREIGN KEY (event_id) REFERENCES events (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
