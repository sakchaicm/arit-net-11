-- Design migration step 2 for the existing registration tables
-- (docs/architecture/ARIT-NET-11-DATABASE-DESIGN.md, "แผน migration และจุดตรวจรับ" step 2):
-- add the new columns as NULLable, then backfill event_id and the per-person master links
-- from the data already stored. Existing public_id / request_key values, the university_code
-- column and the OTHER affiliation text (organization) are kept unchanged.
--
-- Step 3 (NOT NULL, foreign keys, UNIQUE(event_id, id), dropping the transitional DEFAULT below,
-- replacing ON DELETE CASCADE) is NOT part of this file: it comes after the writers are switched.
-- DDL commits implicitly: this file is not atomic (see src/modules/db/migrations.ts).

-- 1. Reference rows the backfill needs: codes only, with neutral labels (the code itself).
--    db/seed/p0_arit_net_11.sql sets the real title, names, labels, order and host; this file is
--    immutable once applied, so it holds nothing that tracks the TypeScript config. Inserting is
--    a no-op where the seed already created the row. Codes the form adds later come from the
--    seed; rows that still cannot be linked show up in `npm run db:report`.
INSERT INTO events (slug, edition_number, timezone, status, title_th)
VALUES ('arit-net-11', 11, 'Asia/Bangkok', 'PUBLISHED', 'ARIT NET 11')
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO universities (code, name_th, short_name_th) VALUES
  ('RMUTK', 'RMUTK', 'RMUTK'),
  ('RMUTTO', 'RMUTTO', 'RMUTTO'),
  ('RMUTT', 'RMUTT', 'RMUTT'),
  ('RMUTP', 'RMUTP', 'RMUTP'),
  ('RMUTR', 'RMUTR', 'RMUTR'),
  ('RMUTL', 'RMUTL', 'RMUTL'),
  ('RMUTSV', 'RMUTSV', 'RMUTSV'),
  ('RMUTSB', 'RMUTSB', 'RMUTSB'),
  ('RMUTI', 'RMUTI', 'RMUTI'),
  ('OTHER', 'OTHER', 'OTHER')
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO attendee_types (event_id, code, label_th, display_order, is_enabled)
SELECT e.id, src.code, src.label_th, src.display_order, TRUE
FROM (
  SELECT 'staff_member' AS code, 'staff_member' AS label_th, 0 AS display_order
  UNION ALL SELECT 'executive', 'executive', 0
  UNION ALL SELECT 'guest', 'guest', 0
) AS src
JOIN events e ON e.slug = 'arit-net-11'
ON DUPLICATE KEY UPDATE is_enabled = attendee_types.is_enabled;

INSERT INTO diet_options (event_id, code, label_th, display_order, is_enabled)
SELECT e.id, src.code, src.label_th, src.display_order, TRUE
FROM (
  SELECT 'normal' AS code, 'normal' AS label_th, 0 AS display_order
  UNION ALL SELECT 'vegetarian', 'vegetarian', 0
  UNION ALL SELECT 'halal', 'halal', 0
  UNION ALL SELECT 'allergy', 'allergy', 0
) AS src
JOIN events e ON e.slug = 'arit-net-11'
ON DUPLICATE KEY UPDATE is_enabled = diet_options.is_enabled;

-- 2. New NULLable columns (dictionary: registrations / registration_participants).
--    Time columns follow 001's TIMESTAMP(3) so each table keeps one time type until step 3.
--    coordinator_user_id / user_id get their FKs when the users table exists (P0 accounts).
ALTER TABLE registrations
  ADD COLUMN event_id BIGINT UNSIGNED NULL AFTER id,
  ADD COLUMN coordinator_user_id BIGINT UNSIGNED NULL AFTER coordinator_email,
  ADD COLUMN registration_source VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT 'WEB' AFTER mode,
  ADD COLUMN university_id BIGINT UNSIGNED NULL AFTER registration_source,
  ADD INDEX ix_registrations_event (event_id, id);

ALTER TABLE registration_participants
  ADD COLUMN event_id BIGINT UNSIGNED NULL AFTER registration_id,
  ADD COLUMN user_id BIGINT UNSIGNED NULL AFTER event_id,
  ADD COLUMN university_id BIGINT UNSIGNED NULL AFTER university_code,
  ADD COLUMN attendee_type_id BIGINT UNSIGNED NULL AFTER attendee_type,
  ADD COLUMN diet_option_id BIGINT UNSIGNED NULL AFTER diet,
  ADD COLUMN shirt_size_id BIGINT UNSIGNED NULL AFTER diet_note,
  ADD COLUMN confirmed_at TIMESTAMP(3) NULL AFTER status,
  ADD COLUMN cancelled_at TIMESTAMP(3) NULL AFTER confirmed_at,
  ADD INDEX ix_participants_event_status (event_id, status, university_id, id);

-- 3. Backfill. Every existing row belongs to the only event, ARIT NET 11; all came from the web form.
SET @arit_net_11_event_id = (SELECT id FROM events WHERE slug = 'arit-net-11');

UPDATE registrations
SET event_id = @arit_net_11_event_id, registration_source = 'WEB'
WHERE event_id IS NULL;

UPDATE registration_participants p
JOIN registrations r ON r.id = p.registration_id
SET p.event_id = r.event_id
WHERE p.event_id IS NULL;

-- Codes compare byte-for-byte (001 stores them in a case-insensitive collation).
UPDATE registration_participants p
JOIN universities u ON CAST(u.code AS BINARY) = CAST(p.university_code AS BINARY)
SET p.university_id = u.id
WHERE p.university_id IS NULL;

UPDATE registration_participants p
JOIN attendee_types t ON t.event_id = p.event_id AND CAST(t.code AS BINARY) = CAST(p.attendee_type AS BINARY)
SET p.attendee_type_id = t.id
WHERE p.attendee_type_id IS NULL;

UPDATE registration_participants p
JOIN diet_options d ON d.event_id = p.event_id AND CAST(d.code AS BINARY) = CAST(p.diet AS BINARY)
SET p.diet_option_id = d.id
WHERE p.diet_option_id IS NULL;

-- confirmed_at / cancelled_at / user_id / shirt_size_id stay NULL: 001 has no source for them.

-- 4. Transitional: until the writers pass event_id (step 3), rows inserted by the current
--    saveRegistration get the single event's id from a column DEFAULT. A DEFAULT must be a
--    literal, so the id is spliced in with a prepared statement (fails loudly if the event is missing).
SET @ddl = CONCAT('ALTER TABLE registrations ALTER COLUMN event_id SET DEFAULT ', @arit_net_11_event_id);
PREPARE set_event_default FROM @ddl;
EXECUTE set_event_default;
DEALLOCATE PREPARE set_event_default;

SET @ddl = CONCAT('ALTER TABLE registration_participants ALTER COLUMN event_id SET DEFAULT ', @arit_net_11_event_id);
PREPARE set_event_default FROM @ddl;
EXECUTE set_event_default;
DEALLOCATE PREPARE set_event_default;
