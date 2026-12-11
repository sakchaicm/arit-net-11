# พจนานุกรมข้อมูลและข้อบังคับฐานข้อมูล ARIT NET 11

แบบออกแบบสำหรับ MySQL 8.4 · ฉบับทบทวน 11 ธันวาคม 2569

ใช้คู่กับ [แบบจำลองและขอบเขตทุกโมดูล](ARIT-NET-11-DATABASE-DESIGN.md) เอกสารนี้กำหนดคอลัมน์หลัก คีย์ และกรณีที่ต้องทดสอบก่อนสร้าง migration ชื่อคอลัมน์ของระบบที่ใช้อยู่ยึดตาม [migration 001](../../db/migrations/001_registration.sql) จนกว่าจะสลับการอ่านและเขียนสำเร็จ

## ข้อตกลงร่วมกัน

- `PK` คือคีย์หลัก `UQ` คือคีย์ไม่ซ้ำ และ `FK` คือคีย์อ้างอิง `event_id` ใช้กับข้อมูลที่เป็นของงานหนึ่งงาน ทุก FK ระหว่างตารางในงานเดียวกันใช้คู่ `(event_id, id)` หรือคีย์ผสมที่เจาะจงกว่า โดยฝั่งปลายทางมี `PK` หรือ `UQ` ที่มีคอลัมน์ตรงกัน [ข้อกำหนด Foreign Key ของ MySQL](https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html)
- ใช้ `BIGINT UNSIGNED` สำหรับ ID ภายใน ส่งเป็น string เมื่อออกจากชั้นข้อมูล ใช้ `DATETIME(3)` สำหรับเวลา UTC ในตารางใหม่ และ `DATE` สำหรับวันตามเขตเวลางาน คงชนิดและความหมายของเวลาใน `001` จนผ่านการทดสอบย้ายข้อมูล ถ้าเก็บ digest SHA-256 ใช้ `BINARY(32)`
- คอลัมน์ในคีย์กันซ้ำทางธุรกิจเป็น `NOT NULL` เว้นแต่ตั้งใจให้มีหลายแถวที่ยังไม่ได้เลือกค่า MySQL อนุญาตหลาย `NULL` ภายใต้ `UNIQUE` กรณีต้องมีค่าปัจจุบันหนึ่งรายการให้ใช้ PK ของตารางตัวชี้หรือคีย์ขอบเขตที่เป็น `NOT NULL` [ข้อกำหนด Unique Index ของ MySQL](https://dev.mysql.com/doc/refman/8.4/en/create-index.html)
- เวลาในประวัติใช้ `occurred_at` เมื่อทราบเวลาเกิดจริงและ `recorded_at` สำหรับเวลาที่ระบบบันทึก ประวัติที่มีผลต่อสิทธิ์ต้องมีลำดับที่กำหนดภายใต้ lock เดียวกัน ใช้ลำดับนั้นตัดสิน current state ตัวนับและผลรวมสร้างใหม่จากข้อมูลต้นทางได้

## P0 งาน เนื้อหา และข้อมูลอ้างอิง

| ตาราง | คอลัมน์หลักและคีย์ |
| --- | --- |
| `events`, `event_days` | `events(id, slug, edition_number, timezone, status, title_th, starts_at, ends_at)` โดย `UQ(slug)` และตรวจ `starts_at < ends_at` เมื่อกำหนดครบ `event_days(id, event_id, local_date, display_order)` โดย `UQ(event_id, local_date)` |
| `venues`, `event_rooms`, `venue_travel_options`, `hotels` | `venues` เก็บชื่อ ที่อยู่ `map_url` และสื่อแผนที่ `event_rooms` ผูก `venue_id` กับรหัสห้อง ชั้น และความจุ `venue_travel_options` ผูกสถานที่กับประเภทการเดินทางและคำอธิบาย `hotels` เก็บชื่อ `booking_url` ระยะทาง และลำดับ ข้อมูลถูกเผยแพร่ตามสถานะของงานและรายการ |
| `program_sessions`, `speakers`, `program_session_speakers` | `program_sessions` ผูก `event_day_id`, `room_id` มีเวลาเริ่ม/จบและสถานะ `speakers` มีชื่อ ตำแหน่ง สังกัด รูป และสถานะเผยแพร่ ตารางเชื่อมใช้ `PK(event_id, program_session_id, speaker_id)` พร้อม `display_order` ตรวจว่าช่วงเวลาอยู่ในวันเดียวกันตามเขตเวลางานก่อนเผยแพร่ |
| `event_content`, `event_contacts` | เนื้อหาเก็บ `page_key`, `section_key`, `locale`, `revision`, `status`, `published_at` และ `UQ(event_id, page_key, section_key, locale, revision)` ระบบอ่านฉบับเผยแพร่ล่าสุดตาม revision ส่วนช่องทางติดต่อเก็บประเภท ป้ายกำกับ ค่า ลำดับ และสถานะเผยแพร่ |
| `universities`, `event_universities`, `attendee_types`, `diet_options`, `shirt_sizes` | `universities` ใช้ `UQ(code)` เก็บชื่อทางการและชื่อย่อ `event_universities` ใช้ `PK(event_id, university_id)` พร้อม `is_host`, `display_order`, `is_enabled` อีกสามตารางมี `UQ(event_id, code)` พร้อมชื่อแสดงผลและสถานะ Seed รหัสจาก [ค่ามหาวิทยาลัย](../../src/config/universities.ts) และ [ตัวเลือกฟอร์มปัจจุบัน](../../src/modules/registration/schema.ts) เพื่อให้ backfill ได้ครบ |
| `sponsor_organizations`, `event_sponsors`, `sponsor_tiers`, `booths` | `event_sponsors` ผูกองค์กรกับงานและระดับด้วย `UQ(event_id, sponsor_organization_id)` `sponsor_tiers` ใช้ `UQ(event_id, code)` ส่วน `booths` ใช้ `UQ(event_id, code)` เก็บ `event_sponsor_id`, `venue_id`, คำอธิบายตำแหน่ง และจุดอ้างอิงผังบูธ ผู้แก้ตำแหน่งต้องเลือกสถานที่ของงานเดียวกัน |

## P0 ลงทะเบียน บัญชี ความเป็นส่วนตัว และบัตร

| ตาราง | คอลัมน์หลักและคีย์ |
| --- | --- |
| `registrations` | คง `id`, `public_id`, `request_key`, `request_hash`, `mode`, `status` และข้อมูลเดิม เพิ่ม `event_id`, `coordinator_user_id` แบบ nullable, `submitted_at`, `registration_source` และ `university_id` ของกลุ่มเมื่อใช้ คง `UQ(public_id)` และ `UQ(request_key)` ระหว่างย้ายข้อมูล อีเมลผู้ประสานงานเพียงอย่างเดียวไม่ให้สิทธิ์อ่านรายการ |
| `registration_participants` | คง `id`, `registration_id` และข้อมูลเดิม เพิ่ม `event_id`, `user_id` แบบ nullable, `university_id`, `attendee_type_id`, `diet_option_id`, `shirt_size_id`, `confirmed_at`, `cancelled_at` คง `UQ(registration_id, email)` ตามพฤติกรรมปัจจุบันและเก็บสังกัด `OTHER` รายคน เพิ่ม `UQ(event_id, user_id)` เฉพาะเมื่อยืนยันนโยบายว่าหนึ่งบัญชีแทนผู้เข้าร่วมได้หนึ่งรายต่อหนึ่งงานเท่านั้น |
| `registration_status_events`, `participant_status_events` | FK ถึงรายการหรือผู้เข้าร่วมโดยตรง มี `sequence`, `from_status`, `to_status`, `actor_user_id`, `reason`, `operation_request_id`, เวลา และ `UQ(event_id, entity_id, sequence)` โดย `entity_id` ในข้อกำหนดนี้หมายถึง FK เฉพาะตาราง เขียนสถานะและประวัติในธุรกรรมเดียว บันทึกสถานะจากการย้ายข้อมูลเป็น baseline ณ เวลาย้ายเมื่อไม่มีเวลาเหตุการณ์เดิม |
| `participant_confirmations`, `registration_imports`, `registration_import_rows` | ตารางยืนยันผูกผู้เข้าร่วม แหล่งส่ง อีเมลผู้รับที่ตรึงตอนออก `token_digest` ที่ไม่ซ้ำ เวลาหมดอายุและใช้แล้ว การเปลี่ยนอีเมลเพิกถอน token ที่ค้างอยู่ งานนำเข้ามี `created_by`, object key, checksum และสถานะ แต่ละแถวมี `UQ(event_id, import_id, row_number)`, ผลตรวจสอบ และ `participant_id` เมื่อสร้างสำเร็จ |
| `event_registration_policies`, `registration_quotas`, `seat_allocations` | รุ่นนโยบายใช้ `UQ(event_id, version)` และมี `opens_at`, `closes_at`, `edit_until`, `waitlist_enabled`, `max_group_size` โควตาใช้ `UQ(event_id, scope_key)` แบบ `NOT NULL` เช่น `EVENT` หรือ `UNIVERSITY:<id>` สำหรับการจองที่ต้องนับหลายเพดาน ใช้ `PK(event_id, quota_id, participant_id)` ใน `seat_allocations` ให้หนึ่งแถวต่อผู้เข้าร่วมต่อเพดาน มี `HELD`, `CONFIRMED`, `RELEASED`, `hold_until` และ FK ประกอบที่ตรงทั้งงาน |
| `users`, `roles`, `permissions`, `role_permissions` | `users` ใช้ `UQ(canonical_email)` เก็บสถานะและ `email_verified_at` ข้อมูลฟอร์มยังคงอยู่ที่ผู้เข้าร่วมและไม่ใช้เป็นหลักฐานบัญชี `roles` และ `permissions` มี `UQ(code)` และ `role_permissions` ใช้ `PK(role_id, permission_id)` |
| `event_user_roles`, `sponsor_user_roles`, `booth_user_roles` | คีย์ประกอบด้วย `user_id`, `role_id` และขอบเขต `event_id` รวม `event_sponsor_id` หรือ `booth_id` ตามตาราง เก็บผู้ให้สิทธิ์ เวลาเริ่ม หมดอายุ และเพิกถอน ตรวจ scope ปัจจุบันที่เซิร์ฟเวอร์ทุกครั้งที่อ่านหรือเขียนข้อมูล |
| `login_tokens`, `auth_sessions` | ทั้งสองเก็บ `UQ(token_digest)` อ้างถึงบัญชี ระบุเวลาออก หมดอายุ และเพิกถอน `login_tokens` เพิ่ม `consumed_at` ซึ่งต้องเปลี่ยนจาก `NULL` ได้ครั้งเดียว การใช้ token คนละวัตถุประสงค์ตรวจตามชนิดที่เปิด session |
| `privacy_notices`, `notice_acknowledgements`, `consent_purposes`, `participant_consent_events` | ประกาศเก็บ `UQ(event_id, version)`, URL/เนื้อหา และ digest สำหรับฉบับเผยแพร่ หลักฐานรับทราบใช้ `UQ(event_id, participant_id, notice_id)` และ `acknowledged_at` วัตถุประสงค์มี `UQ(code)` ประวัติความยินยอมเก็บ `participant_id`, `purpose_id`, `notice_id`, `GRANTED`/`WITHDRAWN`, `sequence`, `recorded_at` และหลักฐานรายคน `UQ(event_id, participant_id, purpose_id, sequence)` |
| `qr_passes`, `current_qr_passes` | `qr_passes` มี `event_id`, `participant_id`, `token_digest`, `pass_code`, `issued_at`, `expires_at`, `revoked_at` โดย digest ไม่ซ้ำและ `UQ(event_id, pass_code)` ตัวชี้ใช้ `PK(event_id, participant_id)` และ FK `(event_id, participant_id, qr_pass_id)` ไปยัง `qr_passes` เพื่อกันชี้ไปบัตรของบุคคลอื่น |

## P1 ปฏิบัติการ สแกน คะแนน และจับรางวัล

| ตาราง | คอลัมน์หลักและคีย์ |
| --- | --- |
| `checkpoints`, `checkins`, `scan_events` | `checkpoints` เก็บ `scope_type`, `scope_key`, `event_day_id` หรือ `program_session_id` ตามประเภท และ `UQ(event_id, scope_type, scope_key)` `checkins` ใช้ `UQ(event_id, checkpoint_id, participant_id)` พร้อมวิธี `QR`/`MANUAL`, ผู้บันทึก, `scan_event_id`, เวลา และเหตุผลเมื่อทำแทน `scan_events` ใช้ `UQ(event_id, scanner_device_id, client_scan_id)` เก็บประเภทจุดสแกน ผลลัพธ์ เวลาบนอุปกรณ์ เวลารับที่เซิร์ฟเวอร์ และ fingerprint ของคำขอ `scanner_device_id` มาจากตัวระบุอุปกรณ์ที่เซิร์ฟเวอร์ผูกกับสิทธิ์การสแกน |
| `booth_open_windows`, `booth_visits`, `booth_visit_events`, `booth_visitor_notes` | ช่วงเปิดบูธมี `starts_at`, `ends_at` และ FK ไปยังบูธ `booth_visits` ใช้ `UQ(event_id, booth_id, participant_id)` เก็บ `first_seen_at`, `last_seen_at` และสถานะปัจจุบัน ประวัติการกลับผลผูกแถวเยี่ยมกับเหตุผล ผู้ทำและเวลา โน้ตผูก `booth_visit_id` รวม `author_user_id` และขอบเขตบูธ |
| `point_rules`, `point_rule_versions`, `point_ledger` | กติกาใช้ `UQ(event_id, rule_code)` รุ่นใช้ `UQ(event_id, point_rule_id, version)` มี `action_type`, `points`, `daily_limit`, `event_limit`, ช่วงมีผลและนโยบายนับเพดาน Ledger มี `participant_id`, `rule_version_id`, `amount` แบบ signed, `source_key`, `booth_visit_id` เมื่อมาจากบูธ, `reverses_ledger_id` และเวลา `UQ(event_id, source_key)` ใช้คีย์จากเหตุการณ์ธุรกิจที่คงเดิมแม้เปลี่ยนรุ่นกติกา การกลับเต็มหนึ่งครั้งใช้ `UQ(reverses_ledger_id)` พร้อม FK ที่ตรงงานและผู้เข้าร่วม |
| `draw_rule_versions`, `required_booth_sets`, `required_booth_set_items` | รุ่นกติกาเก็บ `mode`, `require_checkin`, ขอบเขตการห้ามชนะซ้ำ และผู้อนุมัติ ชุดบูธเก็บรุ่นและเวลามีผล รายการบูธมี `PK(event_id, required_booth_set_id, booth_id)` และ FK กันบูธข้ามงาน |
| `draw_prizes`, `draw_rounds`, `draw_round_required_booths` | รางวัลเก็บ `quantity` และผู้สนับสนุนที่เกี่ยวข้อง รอบเก็บ `prize_id`, `rule_version_id`, `required_booth_set_id`, `state`, `winner_limit`, `frozen_at`, `pool_count`, `pool_digest` ตาราง snapshot บูธใช้ `PK(event_id, round_id, booth_id)` ตรึงทั้งชุดก่อนจับและต้องมีบูธอย่างน้อยหนึ่งแห่งในโหมดบูธครบ |
| `draw_eligible`, `draw_results` | `draw_eligible` ใช้ `PK(event_id, round_id, participant_id)` เก็บจำนวนบูธที่มีผลและหลักฐานที่ใช้ตัดสิน การจับผูก `draw_results(event_id, round_id, participant_id)` กับคีย์นี้ ผลมี `winner_sequence`, `result_status`, `selected_at`, `selected_by` และ `supersedes_result_id` สำหรับผู้รับแทน `UQ(event_id, round_id, participant_id)` และ `UQ(event_id, round_id, winner_sequence)` เก็บทุกผลไว้ |
| `draw_winner_claims`, `draw_actions` | Claim เป็นแถวกันสิทธิ์ซ้ำใช้ `PK(event_id, exclusion_scope_id, participant_id)` และ FK ไปยังผล โดย `exclusion_scope_id` เป็นรหัสขอบเขตที่ใช้งานจริงและคงที่ เช่นทั้งงาน Action เก็บ `round_id`, `result_id` เมื่อเกี่ยวข้อง, `actor_user_id`, `operation_request_id`, ชนิด เวลา และเหตุผลสำหรับตรึงรอบ จับ รับรางวัล สละสิทธิ์ และยกเลิก |

## P0–P2 อีเมล หลังบ้าน รายงาน และฟังก์ชันเสริม

| ตาราง | คอลัมน์หลักและคีย์ |
| --- | --- |
| `operation_requests`, `email_campaigns`, `email_jobs`, `email_delivery_attempts` | คำขอซ้ำใช้ `UQ(event_id, operation_code, idempotency_key)` พร้อม fingerprint และรหัสผลลัพธ์ ใช้กุญแจเดิมซ้ำจะคืนผลเดิมหลังตรวจสิทธิ์ อีเมลมีแคมเปญและงานแยกรายผู้รับ `UQ(event_id, delivery_key)` เก็บสถานะ lease และเวลานัดส่ง ประวัติแต่ละครั้งใช้ `UQ(event_id, email_job_id, attempt_number)` |
| `audit_events`, `export_jobs`, `incidents`, `incident_updates` | Audit มีชนิด ผู้ทำ เป้าหมาย ผล เวลา และ request ID ตัวอ้างอิง audit เก็บรหัสย้อนหลังได้ตามนโยบายแม้ปิดบัญชีแล้ว Export มี `requested_by`, ขอบเขต, ตัวกรอง, object key, `expires_at` และสถานะ Incident มีเวลาเริ่ม/ฟื้นตัว เจ้าของ ความรุนแรง และประวัติการอัปเดต รายงานอ่านจาก view/queries โดยทดสอบตัวหารและข้อมูลที่กรองด้วยสิทธิ์ |
| `participant_session_bookmarks`, `contact_shares`, `certificate_issues` | กำหนดการส่วนตัวใช้ `PK(event_id, participant_id, program_session_id)` การแบ่งปันเก็บผู้แชร์ ขอบเขตผู้รับ/บูธ อ้างหลักฐานความยินยอม เวลาหมดอายุ และเพิกถอน ใบประกาศเก็บ `participant_id`, `certificate_type`, `serial`, รุ่นเกณฑ์ เวลาออก/เพิกถอน และ `UQ(serial)` |
| `media_assets`, `event_gallery_items` | สื่อเก็บ `storage_key` ไม่ซ้ำ ขนาด ชนิดไฟล์ เจ้าของ และขอบเขตการเข้าถึง รายการแกลเลอรีผูกงาน สื่อ คำอธิบาย ลำดับและสถานะเผยแพร่ ตรวจขอบเขตก่อนออกลิงก์สำหรับไฟล์จำกัดสิทธิ์ |
| `survey_versions`, `survey_questions`, `survey_responses`, `survey_answers` | รุ่นเก็บ `survey_key`, `version`, `response_mode`, เวลาเปิด/ปิด และ `UQ(event_id, survey_key, version)` ผู้ตอบมี `participant_id` เฉพาะแบบระบุตัวตน ใช้ FK คู่ไปยังรุ่น คำตอบมีคีย์ผูก `response_id` และ `question_id` โดยใช้ `survey_version_id` ร่วมในทั้งสอง FK เพื่อกันคำถามข้ามรุ่น |

## กรณีตรวจรับก่อนเปิดแต่ละโมดูล

| สถานการณ์ | ผลที่ต้องตรวจได้ |
| --- | --- |
| รับสมัครพร้อมกันในที่นั่งสุดท้าย ทั้งสองรายการนับเพดานงานและสังกัด | ล็อกทุกแถวโควตาตามลำดับ `quota_id` ตรวจที่นั่งหลังได้ lock และบันทึก `seat_allocations` ทั้งสองเพดานในธุรกรรมเดียว ยืนยันได้ตามจำนวนที่เหลือ การยกเลิกและหมดอายุคืนเพดานพร้อมกัน [InnoDB Locking Reads](https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html) |
| กลุ่มสามคนยืนยันสองคน อีกคนยกเลิก แล้วยิงลิงก์เก่าซ้ำ | สถานะรายคนและสถานะรวมตรงตามนโยบาย บัตรออกเฉพาะรายที่ยืนยัน ลิงก์ที่ใช้แล้วคืนผลเดิมตามสิทธิ์ ลิงก์ที่เพิกถอนใช้เปลี่ยนสถานะไม่ได้ |
| ผู้สนับสนุนขอข้อมูลจากบูธอื่น หรือถึงเวลาถอนความยินยอมหลังคิว export | API ปฏิเสธข้ามบูธ ผู้รับไฟล์ตรวจสิทธิ์ซ้ำตอนสร้างและก่อนปล่อยดาวน์โหลด ไฟล์ที่มีข้อมูลรายบุคคลถูกยกเลิกหรือสร้างใหม่เมื่อหลักฐานความยินยอมเปลี่ยนไป |
| ซิงก์สแกน QR ซ้ำ เปลี่ยน payload ด้วยรหัสเดิม หรือซิงก์หลังเพิกถอนบัตร | คำขอเดิมมีผลครั้งเดียว payload ต่างคืน conflict บัตรที่ถูกเพิกถอนใช้ไม่ได้ ผลออฟไลน์ค้างอยู่ในสถานะรอตรวจจนเซิร์ฟเวอร์ตอบ กรณียกเว้นต้องมีผู้อนุมัติและเหตุผล |
| สแกนบูธสองแห่งพร้อมกันเมื่อใกล้เพดานคะแนน แล้วมีการกลับคะแนน | ล็อกแถว `(event_id, participant_id)` ก่อนตรวจเพดานและเพิ่ม ledger เพื่อกันให้คะแนนเกิน กติกาต้องระบุว่าจะนับเครดิตรวมก่อนกลับหรือยอดสุทธิ การกลับรายการเพิ่มประวัติและกระทบยอดได้ |
| รอบสองรอบใช้รางวัลชุดเดียวกัน ห้ามได้ซ้ำตามขอบเขตเดียวกัน หรือมีการสละสิทธิ์ | ล็อกแถวรางวัลก่อนรอบด้วยลำดับเดียวกันทุกเส้นทาง ตรวจจำนวนรางวัลที่ยังจองหรือมอบได้ในธุรกรรม จองสิทธิ์ชนะผ่านคีย์ claim ข้ามรอบและลองคนที่ยังมีสิทธิ์เมื่อคีย์ชน การสละสิทธิ์คืนสิทธิ์เมื่อกติกาอนุญาตและรักษาผลเดิมไว้ |
| สร้างรอบบูธครบด้วยชุดบูธว่าง บูธข้ามงาน หรือมีการเยี่ยมที่ถูกกลับผล | ตรึงรอบไม่ได้เมื่อชุดว่างหรือ FK ผิดงาน ผู้เข้าร่วมผ่านเมื่อทุกบูธใน snapshot มี visit ที่ใช้ได้ ณ จุดตัดเวลาเท่านั้น การเปลี่ยนภายหลังใช้กระบวนการยกเลิกหรือสร้างรอบใหม่ |
| งานอีเมลหมด lease หลังผู้ให้บริการรับข้อความ แต่ worker ยังไม่ได้บันทึก | ใช้ delivery key เดิมที่ผู้ให้บริการรองรับ หรือกระทบยอดสถานะ provider ก่อน retry เก็บประวัติ attempt และส่งสถานะที่ยังไม่ทราบให้ผู้ดูแลตรวจ |
| แบบสำรวจไม่ระบุตัวตนและผู้ใช้ขอคำตอบด้วยรหัสคำถามข้ามรุ่น | คำตอบแบบไม่ระบุตัวตนไม่มี `participant_id` และต้องตรวจไม่ผูกกลับด้วยข้อมูลแวดล้อมที่เก็บโดยไม่จำเป็น FK ปฏิเสธคำถามข้ามรุ่นและการเข้าถึงใช้สิทธิ์ของงาน |

จัดลำดับการสร้าง migration ตามการพึ่งพา โดยเริ่มจากงานและ master ตามด้วยการลงทะเบียนและตัวตน กติกาความเป็นส่วนตัวและบัตร จากนั้นจึงเพิ่มงานปฏิบัติการและ P2 ทดสอบทั้งฐานว่างและฐานที่ใช้ `001` พร้อมข้อมูลตัวอย่างก่อนสลับเส้นทางเขียน ใช้ [แผน migration และจุดตรวจรับ](ARIT-NET-11-DATABASE-DESIGN.md#แผน-migration-และจุดตรวจรับ) สำหรับขั้นส่งมอบ
