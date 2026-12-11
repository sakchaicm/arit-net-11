# DESIGN-DECISION-LOG — ARIT NET 11

| | |
|---|---|
| เวอร์ชัน | 0.1 (Draft) |
| วันที่ | 2026-12-10 |
| สถานะ | ทุกรายการเป็น **PROPOSED** จนกว่าคณะกรรมการจัดงาน ARIT NET 11 จะพิจารณา |

## ข้อจำกัดของรอบนี้

- **ไม่มี repository ของโครงการให้ตรวจ** — ยังไม่ได้อ่าน CONTEXT.md, AGENTS.md, SRS, SDD หรือเอกสาร UI/UX เดิม
- การเปรียบเทียบกับ frontend baseline `#353940` ทำได้เฉพาะระดับหลักการ (DD-001) ยังไม่ได้เทียบกับ code จริง
- SRS requirement mapping ยังทำไม่ได้
- งานรอบนี้สร้างเป็น package ใหม่ ไม่ได้เขียนทับไฟล์ใดของโครงการ

---

## รายการตัดสินใจ

### DD-001 — เปลี่ยนสีหลักของ UI จาก Charcoal `#353940` เป็น Navy/Blue
- **บริบท:** brief ระบุว่า frontend เดิมใช้ `#353940` เป็น baseline; brand ใหม่ใช้ Navy เป็นสีหลักในทุกสื่อ
- **ตัดสินใจ:** Primary = `#23428F`, Heading/พื้นเข้ม = `#14234D`; คง `#353940` ไว้เป็น **สี body text** (neutral-700)
- **เหตุผล:** รักษาความต่อเนื่องกับของเดิมในระดับข้อความ (11.6:1 บนขาว) ขณะที่องค์ประกอบ brand ย้ายไป Navy
- **ผลกระทบ:** ต้องไล่แทนที่การใช้ `#353940` เป็นพื้นปุ่ม/nav ใน code เดิม — **ขอบเขตจริงยังไม่ทราบจนกว่าจะได้ตรวจ repo**

### DD-002 — ใช้ Brand Blue (ไม่ใช่ Brand Navy) เป็นสี interactive
- **ตัดสินใจ:** ปุ่ม primary, link, focus ring ใช้ `#23428F`; `#14234D` สงวนไว้สำหรับ heading และพื้นเข้ม
- **เหตุผล:** Navy `#14234D` ใกล้ดำเกินไปเมื่อเป็นปุ่ม แยกจากข้อความ charcoal ได้ยาก; Blue ยังได้ 9.34:1 และโลโก้บนพื้นขาวก็วัดได้ใกล้ Blue (`≈#1A3080`)

### DD-003 — Gold และ Cyan เป็นสีพื้น/เส้นเท่านั้น มี token แยกสำหรับข้อความ
- **บริบท:** `#F6A313` บนขาว = 2.07:1, `#0CB6CD` บนขาว = 2.45:1 ไม่ผ่าน AA
- **ตัดสินใจ:** เพิ่ม `gold-700 #8A5207` (6.38:1) และ `cyan-700 #0B6472` (6.82:1) สำหรับข้อความบนพื้นสว่าง; ปุ่มทองใช้ข้อความ navy-900 (7.38:1)
- **ทางเลือกที่ไม่เลือก:** ปรับ Brand Gold ให้เข้มขึ้น — ไม่ทำ เพราะเป็นการแก้สี brand

### DD-004 — ไม่นำสี node/พู่ของโลโก้มาเป็น UI token
- **เหตุผล:** (1) brief ให้ใช้ accent อย่างจำกัด (2) ความหมายของแต่ละสียังไม่ยืนยัน หากนำไปใช้อาจถูกอ่านว่าแทน มทร. แห่งใดแห่งหนึ่ง (3) สีรุ้งใน UI จะแข่งกับโลโก้
- **ผลกระทบ:** กราฟและ badge ใช้ชุดสีจาก palette หลัก 5 สีเท่านั้น

### DD-005 — Semantic colors แยกจาก Brand colors
- **ตัดสินใจ:** Success เขียว, Warning ส้มเข้ม `#B45309`, Error แดง, Info ใช้ navy-600
- **เหตุผล:** ถ้า Gold = warning ปุ่ม CTA สีทองจะถูกอ่านเป็นคำเตือน; Warning จึงใช้ส้มที่เข้มและอิ่มต่างจาก Gold ชัดเจน และบังคับมีไอคอนประกอบ

### DD-006 — เพิ่ม `neutral-450 #7C8594` เป็นขอบ form control
- **บริบท:** Border `#E5E7EB` ใน brief ได้ 1.24:1 บนขาว ไม่ผ่าน WCAG 1.4.11 (3:1) สำหรับขอบ input/checkbox
- **ตัดสินใจ:** `#E5E7EB` ใช้กับ divider และขอบ card; control ใช้ `#7C8594` (3.72:1 บนขาว, 3.50:1 บน Background)

### DD-007 — Dark surface ใช้ผ่าน scope `.theme-dark` ไม่ทำ dark mode ทั้งระบบ
- **ตัดสินใจ:** พื้นเข้มใช้เฉพาะ Hero, Footer, Lucky Draw, ส่วนหัว QR Pass; ไม่มี toggle dark mode ในรอบนี้
- **เหตุผล:** brief กำหนด Navy + White เป็นหลักและ Admin เป็น light surface; ลดขอบเขตการทดสอบ contrast

### DD-008 — Font pairing: Anuphan (heading) + Noto Sans Thai (body ไทย) + Inter (Latin/ตัวเลข)
- **เหตุผล:** ดู `TYPOGRAPHY.md` §1; Inter วางหน้าใน stack เพื่อให้ตัวเลขสม่ำเสมอทั้งระบบ
- **ทางเลือก:** IBM Plex Sans Thai ตระกูลเดียว
- **ข้อจำกัด:** ไม่ใช่ฟอนต์ของโลโก้ (ระบุไม่ได้จากภาพ)

### DD-009 — Line-height ภาษาไทยสูงกว่าค่าปกติของ Latin และไม่ใช้ tracking/uppercase/italic
- **ตัดสินใจ:** Body 1.75, Heading ≥ 1.2; ขนาดไทยต่ำสุด 13px
- **เหตุผล:** ป้องกันสระ/วรรณยุกต์ซ้อนชั้นถูกตัดหรือชนบรรทัด

### DD-010 — กฎการใช้โลโก้ชั่วคราว (จนกว่าจะได้คู่มือทางการ)
- **ตัดสินใจ:**
  - Clear space รอบ lockup ≥ ความสูงของตัวอักษร "N" ใน wordmark
  - ความกว้าง lockup ต่ำสุดบนจอ 160px; ต่ำกว่านั้นต้องใช้ simplified mark (AST-04) ซึ่งยังไม่มี → navbar มือถือใช้ lockup ที่ 160px ไปก่อน
  - ใช้เวอร์ชัน on-light บนพื้นขาว/neutral-50 และ on-dark บน navy-900/950 เท่านั้น ไม่วางบนภาพถ่ายหรือสีอื่น
  - ห้ามวาดใหม่ บิดสัดส่วน เปลี่ยนสี ใส่เงา หรือแยกชิ้นส่วน
- **สถานะ:** ข้อเสนอของงาน Design System ไม่ใช่ข้อกำหนดของ brand

### DD-011 — Pattern วางที่ขอบ ใช้แบบ tone-on-tone
- **ตัดสินใจ:** ลายวงจร–โคมใช้ได้ใน Hero, section divider, ฉาก Lucky Draw, ส่วนหัว QR Pass; วางชิดขอบซ้าย/ขวาหรือด้านล่าง เว้นกลาง; ห้ามใช้ใน Admin/Sponsor workspace, หลังข้อความ body, หรือใน card/table
- **เหตุผล:** ตรงกับวิธีใช้ในภาพอ้างอิง และตรงกับ brief ที่ให้ใช้ motif "subtly"
- **ข้อจำกัด:** ต้องรอไฟล์ pattern (AST-06, AST-07); ระหว่างนี้ screen preview จะใช้พื้นที่ว่างติดป้าย placeholder ไม่วาด pattern เลียนแบบ

### DD-012 — Radius และ elevation แบบจำกัด
- **ตัดสินใจ:** radius 4/8/12/16px; เงา 2 ระดับ สีเงาอิง navy; ไม่มี gradient, glow, glassmorphism
- **เหตุผล:** หลีกเลี่ยงหน้าตา SaaS template ตาม brief; มุมมนระดับกลางเข้ากับปลายโค้งของ wordmark

### DD-013 — เอกสารเขียนภาษาไทย คงศัพท์เทคนิคภาษาอังกฤษ
- ตามที่ผู้ใช้เลือก 2026-12-10

### DD-014 — รอบแรกส่งเฉพาะ Brand Analysis + Tokens
- ตามที่ผู้ใช้เลือก 2026-12-10 และตาม brief ข้อ 12 ("Begin with Brand Analysis and Design Tokens")
- **ยังไม่ได้ทำ:** BRAND-GUIDELINES, SPACING-AND-LAYOUT, UI-UX-SPECIFICATION, COMPONENT-INVENTORY, RESPONSIVE-STANDARD, ACCESSIBILITY-STANDARD, components ใน `src/components/`, และ preview 8 หน้าจอ

---

## การตรวจสอบที่ทำแล้วในรอบนี้

| รายการ | ผล |
|---|---|
| Contrast ratio ทุกคู่ที่อ้างใน COLOR-TOKENS.md | คำนวณด้วยสูตร WCAG แล้ว |
| `tokens.css` compile ด้วย Tailwind CSS v4.3.5 | ผ่าน; utility เช่น `bg-primary`, `text-h1`, `nums-tabular` ถูกสร้าง |
| `brand.ts` type-check (`tsc --strict`) | ผ่าน |
| `fonts.ts` | **ยังไม่ได้ compile** (ต้องมีโครงการ Next.js) |
| ทดสอบใน browser จริง, screen reader, CVD simulation | **ยังไม่ได้ทำ** |

---

## รายการที่ต้องให้คณะกรรมการตัดสิน

| # | ประเด็น | เกี่ยวข้องกับ |
|---|---|---|
| 1 | ส่ง master logo และ asset ตาม BRAND-ASSET-REGISTER §2 | AST-01 ถึง AST-11 |
| 2 | ยืนยันค่าสีทางการ 5 สี และสีโลโก้บนพื้นสว่าง (Blue หรือ Navy) | DD-002, AST-08 |
| 3 | ยืนยันความหมายของ 9 องค์ประกอบในโลโก้ และมี/ไม่มีการ map สีกับ มทร. | DD-004 |
| 4 | ยืนยันถ้อยคำ descriptor ("9 Rajamangala University") และชื่องานภาษาไทย | BRAND-ANALYSIS §5 |
| 5 | อนุมัติ font pairing หรือแจ้งฟอนต์ที่กำหนดไว้แล้ว | DD-008 |
| 6 | นโยบายเลขอารบิก/เลขไทย | TYPOGRAPHY §3 |
| 7 | อนุมัติกฎการใช้โลโก้ชั่วคราว หรือส่งคู่มือทางการ | DD-010 |
| 8 | ยืนยันชื่อเรียกและความเหมาะสมของลวดลายล้านนา | BRAND-ANALYSIS §8 |
| 9 | ให้สิทธิ์เข้าถึง repository และ SRS/SDD | ข้อจำกัดของรอบนี้ |
