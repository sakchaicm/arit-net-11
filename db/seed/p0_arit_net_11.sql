-- P0 seed for ARIT NET 11: the event, universities and registration form options.
-- Idempotent: safe to re-run after every `npm run db:migrate` (INSERT … ON DUPLICATE KEY UPDATE).
-- This is where display text, order and the host are edited until the admin content UI exists
-- (tests/db/seed-data.test.ts keeps it equal to src/config/universities.ts,
-- src/config/public-site.ts and the registration schema). Migration 003 inserts the same codes
-- with neutral labels for its backfill; this seed overwrites those labels.
-- Event dates, venue, rooms, sessions, speakers, hotels and contacts are not seeded: they are
-- still "[รอประกาศ]" and are never hard-coded. Shirt sizes are not seeded: none are offered yet.
-- Uses the MySQL 8.0.19+ row alias (`AS new`) instead of the deprecated VALUES() function.

INSERT INTO events (slug, edition_number, timezone, status, title_th)
VALUES ('arit-net-11', 11, 'Asia/Bangkok', 'PUBLISHED', 'การประชุมเครือข่ายสำนักวิทยบริการและเทคโนโลยีสารสนเทศ 9 มทร. ครั้งที่ 11') AS new
ON DUPLICATE KEY UPDATE
  edition_number = new.edition_number,
  timezone = new.timezone,
  title_th = new.title_th;

INSERT INTO universities (code, name_th, short_name_th) VALUES
  ('RMUTK', 'มหาวิทยาลัยเทคโนโลยีราชมงคลกรุงเทพ', 'มทร.กรุงเทพ'),
  ('RMUTTO', 'มหาวิทยาลัยเทคโนโลยีราชมงคลตะวันออก', 'มทร.ตะวันออก'),
  ('RMUTT', 'มหาวิทยาลัยเทคโนโลยีราชมงคลธัญบุรี', 'มทร.ธัญบุรี'),
  ('RMUTP', 'มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร', 'มทร.พระนคร'),
  ('RMUTR', 'มหาวิทยาลัยเทคโนโลยีราชมงคลรัตนโกสินทร์', 'มทร.รัตนโกสินทร์'),
  ('RMUTL', 'มหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา', 'มทร.ล้านนา'),
  ('RMUTSV', 'มหาวิทยาลัยเทคโนโลยีราชมงคลศรีวิชัย', 'มทร.ศรีวิชัย'),
  ('RMUTSB', 'มหาวิทยาลัยเทคโนโลยีราชมงคลสุวรรณภูมิ', 'มทร.สุวรรณภูมิ'),
  ('RMUTI', 'มหาวิทยาลัยเทคโนโลยีราชมงคลอีสาน', 'มทร.อีสาน'),
  ('OTHER', 'อื่น ๆ', 'อื่น ๆ') AS new
ON DUPLICATE KEY UPDATE
  name_th = new.name_th,
  short_name_th = new.short_name_th;

-- Display order: Thai alphabetical as on /about and the registration form, OTHER last. RMUTL hosts.
INSERT INTO event_universities (event_id, university_id, is_host, display_order, is_enabled)
SELECT e.id, u.id, src.is_host, src.display_order, TRUE
FROM (
  SELECT 'RMUTK' AS code, 1 AS display_order, FALSE AS is_host
  UNION ALL SELECT 'RMUTTO', 2, FALSE
  UNION ALL SELECT 'RMUTT', 3, FALSE
  UNION ALL SELECT 'RMUTP', 4, FALSE
  UNION ALL SELECT 'RMUTR', 5, FALSE
  UNION ALL SELECT 'RMUTL', 6, TRUE
  UNION ALL SELECT 'RMUTSV', 7, FALSE
  UNION ALL SELECT 'RMUTSB', 8, FALSE
  UNION ALL SELECT 'RMUTI', 9, FALSE
  UNION ALL SELECT 'OTHER', 10, FALSE
) AS src
JOIN universities u ON u.code = src.code
JOIN events e ON e.slug = 'arit-net-11'
ON DUPLICATE KEY UPDATE
  is_host = src.is_host,
  display_order = src.display_order;

INSERT INTO attendee_types (event_id, code, label_th, display_order, is_enabled)
SELECT e.id, src.code, src.label_th, src.display_order, TRUE
FROM (
  SELECT 'staff_member' AS code, 'บุคลากร' AS label_th, 1 AS display_order
  UNION ALL SELECT 'executive', 'ผู้บริหาร', 2
  UNION ALL SELECT 'guest', 'ผู้ได้รับเชิญ', 3
) AS src
JOIN events e ON e.slug = 'arit-net-11'
ON DUPLICATE KEY UPDATE
  label_th = src.label_th,
  display_order = src.display_order;

INSERT INTO diet_options (event_id, code, label_th, display_order, is_enabled)
SELECT e.id, src.code, src.label_th, src.display_order, TRUE
FROM (
  SELECT 'normal' AS code, 'ปกติ' AS label_th, 1 AS display_order
  UNION ALL SELECT 'vegetarian', 'มังสวิรัติ', 2
  UNION ALL SELECT 'halal', 'ฮาลาล', 3
  UNION ALL SELECT 'allergy', 'แพ้อาหาร', 4
) AS src
JOIN events e ON e.slug = 'arit-net-11'
ON DUPLICATE KEY UPDATE
  label_th = src.label_th,
  display_order = src.display_order;
