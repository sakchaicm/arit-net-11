# DESIGN-DECISION-LOG — ARIT NET 11

| | |
|---|---|
| เวอร์ชัน | 0.2 (Draft) |
| วันที่ | 2026-12-10, ปรับปรุง 2026-12-11 |
| สถานะ | ทุกรายการเป็น **PROPOSED** จนกว่าคณะกรรมการจัดงาน ARIT NET 11 จะพิจารณา |

## ข้อจำกัดของรอบแรก (2026-12-10)

- รอบแรกทำโดยไม่มี repository ให้ตรวจ ข้อจำกัดเดิมถูกแทนที่ด้วยผลการตรวจด้านล่าง

## ผลการตรวจ repository (2026-12-11)

- ปัจจุบัน repo มี `AGENTS.md` และ [เอกสารอ้างอิง Master Plan](../references/ARIT-NET-11-MASTER-PLAN.md) ซึ่งเชื่อมไปยัง SRS และ SDD ใน Notion ร่าง platform design spec ที่ใช้ระหว่างออกแบบยังอยู่นอกชุดเอกสารที่เผยแพร่ใน Git
- **ไม่พบ code ของ frontend เดิมที่ใช้ `#353940` เป็น baseline** เมื่อเริ่มตรวจ `src/` มีเพียง `app/layout.tsx`, `config/brand.ts`, `config/fonts.ts`, `styles/tokens.css` จึงไม่มี code ที่ต้องไล่แทนที่ตาม DD-001 การเปรียบเทียบกับ baseline ยังคงทำได้เฉพาะระดับหลักการ
- **มีการแก้ไข repo จากที่อื่นระหว่างรอบนี้** (ดู "การเปลี่ยนแปลงพร้อมกัน" ด้านล่าง)
- ไม่มี business logic ใน repo จึงไม่มีฟังก์ชันเดิมที่ต้องรักษา
- ไฟล์ที่ root เป็นฉบับแยกจากชุดอ้างอิงปัจจุบันใน `docs/design-system/` และ `src/styles/`
- โฟลเดอร์ `design/` ใน working copy มีภาพที่อยู่นอกทะเบียนไฟล์แบรนด์ ดูสถานะใน `BRAND-ASSET-REGISTER.md`
- รอบนี้เขียนเฉพาะเอกสาร ไม่ได้รัน `npm run build`, `typecheck` หรือ `lint` บนเครื่องของผู้ใช้

---

## การเปลี่ยนแปลงพร้อมกันที่พบเมื่อ 2026-12-11

ระหว่างเขียนเอกสารรอบที่สอง มีไฟล์ใหม่ปรากฏใน repo ที่ไม่ได้มาจากงานรอบนี้: `src/app/globals.css`, `src/app/page.tsx`, `src/app/icon.tsx`, `src/components/site-navigation.tsx`, README ฉบับแก้ไข และการอ้างถึง `docs/references/ARIT-NET-11-MASTER-PLAN.md` **รอบนี้ไม่ได้แก้ไฟล์เหล่านี้ และยังไม่ได้ตรวจทานเนื้อหาทั้งหมด** ประเด็นที่เห็นจากการอ่านผ่าน:

| ประเด็น | ขัดกับ | ต้องตัดสิน |
|---|---|---|
| หน้า Home ใช้ภาพประกอบโคมที่สร้างด้วย AI จาก `/images/lanna-lantern.webp` | `BRAND-GUIDELINES.md` §8 และ `BRAND-ASSET-REGISTER.md` | ยืนยันการใช้ภาพประกอบก่อนเผยแพร่หน้า Home สำหรับงานจริง |
| class `.brand-number` แสดงเลข "11" สีทองบนพื้น Navy ใน header | `BRAND-GUIDELINES.md` §2.1 (ไม่ใช้ตัวพิมพ์แทนโลโก้) | ใช้ต่อ หรือเปลี่ยนเป็น `LogoSlot` |
| `globals.css` กำหนด `.site-width` (74rem), `.content-section`, `.button` เป็น class ของตัวเอง | `SPACING-AND-LAYOUT.md` §2 (container 72rem) และ `COMPONENT-INVENTORY.md` (Button เป็น component) | ให้เอกสารตาม code หรือ code ตามเอกสาร |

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
- **รอบที่สอง (2026-12-11) ตามที่ผู้ใช้เลือก:** เขียน BRAND-GUIDELINES, SPACING-AND-LAYOUT, UI-UX-SPECIFICATION, COMPONENT-INVENTORY, RESPONSIVE-STANDARD, ACCESSIBILITY-STANDARD แล้ว (สถานะ PROPOSED)
- **ยังไม่ได้ทำ:** component ตาม inventory และ preview ทั้ง 8 หน้าตาม specification (ผู้ใช้เลือกให้ทำ preview ทั้งแบบ route ใน Next.js และ Design canvas ในรอบถัดไป) หน้า Home และ `SiteNavigation` ที่มีอยู่ถูกพัฒนาแยกจากชุดนี้

### DD-015 — โหลดฟอนต์ด้วย `@fontsource-variable/*` และผูกชื่อใน `globals.css`
- **สถานะ:** `src/config/fonts.ts` โหลด Anuphan, Noto Sans Thai และ Inter ผ่าน `@fontsource-variable/*` ตาม `TYPOGRAPHY.md` §5 `src/app/globals.css` ผูกชื่อฟอนต์เข้ากับตัวแปรที่ `src/styles/tokens.css` ใช้

### DD-016 — Spacing ฐาน 4px ใช้ scale ของ Tailwind v4 โดยไม่เพิ่ม token
- **ตัดสินใจ:** จำกัดขั้นที่ใช้ตาม `SPACING-AND-LAYOUT.md` §1; container 4 แบบ (Public 72rem, Form 36rem, Participant 28rem, Admin 96rem)
- **เหตุผล:** ลดจำนวน token ที่ต้องดูแล และ `tokens.css` ไม่ต้องแก้

### DD-017 — พื้นที่สัมผัสมาตรฐาน 44×44px
- **ตัดสินใจ:** control มาตรฐานสูง 44px; ขนาด 36px ใช้ได้เฉพาะ toolbar ของตารางใน Admin; ปุ่ม "สแกนคนถัดไป" 56px
- **เหตุผล:** กำหนดเป้าสัมผัสขนาดใหญ่สำหรับใช้งานหน้างาน เกณฑ์ [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) ใช้ 24×24 CSS px พร้อมข้อยกเว้น

### DD-018 — Registration เป็น 3 ขั้น (ข้อมูล → ความเป็นส่วนตัว → ตรวจทาน)
- **บริบท:** platform design spec S3 ระบุ 2 ขั้น
- **ตัดสินใจ:** เพิ่มขั้นตรวจทานก่อนส่ง โดยขั้นที่สองแยกการรับทราบประกาศความเป็นส่วนตัวจากความยินยอมที่เลือกได้
- **เหตุผล:** ลดการแก้ไขข้อมูลภายหลัง การทบทวนและแก้ไขก่อนยืนยันเป็นหนึ่งในวิธีป้องกันข้อผิดพลาดสำหรับกรณีที่เข้าเกณฑ์ [WCAG 3.3.4](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html)
- **ผลกระทบ:** ต่างจาก platform design spec ต้องปรับเอกสารฉบับนั้นให้ตรงหากอนุมัติ

### DD-019 — ตารางใน Admin และ Sponsor เปลี่ยนเป็นรายการ card ที่ต่ำกว่า `md`
- **ทางเลือกที่ไม่เลือก:** เลื่อนแนวนอนทุกขนาดจอ — อ่านยากบนมือถือและซ่อนคอลัมน์สำคัญ

### DD-020 — LuckyDrawWheel เป็นส่วนแสดงผลเท่านั้น
- **ตัดสินใจ:** component ไม่สุ่ม รับผลจาก server ผ่าน prop `settleOn` (สอดคล้อง FR-LD-03); เมื่อเครือข่ายขาดจะแสดง error ไม่สุ่มที่ client; reduced motion ข้ามการหมุน
- **เหตุผล:** ความโปร่งใสของการจับรางวัล และ brief ห้ามสร้าง prize selection ปลอม

### DD-021 — ใช้ `LogoSlot` และ `MotifSlot` แทนโลโก้และ pattern จนกว่าจะได้ไฟล์ทางการ
- **ตัดสินใจ:** เพิ่ม 2 component นอกรายการ 34 รายการของ brief; แสดงกรอบ placeholder ที่มีข้อความกำกับ ไม่วาดเลียนแบบ
- **เหตุผล:** DD-010, DD-011 และ brief ห้ามวาดโลโก้ใหม่

### DD-022 — Requirement mapping อ้างรหัส `FR-*` จาก platform design spec
- **บริบท:** SRS ใน Notion เปิดได้จาก [เอกสารอ้างอิง Master Plan](../references/ARIT-NET-11-MASTER-PLAN.md)
- **ตัดสินใจ:** คงรหัส `FR-*` จากร่างวิเคราะห์ที่ใช้ระหว่างออกแบบไว้ใน `UI-UX-SPECIFICATION.md` พร้อมคำอธิบายขอบเขตแต่ละหน้าจอ ร่างดังกล่าวอยู่นอกชุดเอกสารที่เผยแพร่ใน Git
- **ผลกระทบ:** ต้องเทียบกับรหัส SRS ที่คณะกรรมการรับรองก่อนใช้ตรวจรับงาน

---

## บันทึกการตรวจสอบระหว่างจัดทำร่าง

| รายการ | ผล |
|---|---|
| Contrast ratio ทุกคู่ที่อ้างใน COLOR-TOKENS.md | คำนวณด้วยสูตร WCAG แล้ว |
| `tokens.css` compile ด้วย Tailwind CSS v4.3.5 | ผ่าน; utility เช่น `bg-primary`, `text-h1`, `nums-tabular` ถูกสร้าง |
| `brand.ts` type-check (`tsc --strict`) | ผ่าน |
| ฟอนต์และหน้า Home | ตรวจ build, typecheck, lint, การใช้งานด้วยแป้นพิมพ์ และ layout 4 ขนาดจอระหว่างส่งมอบหน้า Home แล้ว |
| การตรวจ Design System ทั้งชุดด้วย screen reader และ CVD simulation | รอดำเนินการ |
| เอกสารรอบที่สอง: ชื่อ token, รหัส FR และลิงก์ไฟล์ตรวจเทียบกับไฟล์ใน repo | ตรวจแล้วด้วย script (2026-12-11) |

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
| 9 | ยืนยันฉบับ SRS/SDD ที่จะใช้ตรวจรับงาน | DD-022 |
| 10 | กติกาบัญชีคะแนนใน P1 | UI-UX-SPECIFICATION ข้อ U1 |
| 11 | รายการ G1–G5, L1–L4, A1–A4, U1–U7 ในเอกสารรอบที่สอง | BRAND-GUIDELINES §12, SPACING-AND-LAYOUT §10, ACCESSIBILITY-STANDARD §8, UI-UX-SPECIFICATION §10 |
| 12 | ภาพในโฟลเดอร์ `design/` คืออะไร และควรขึ้นทะเบียนเป็น asset หรือไม่ | BRAND-ASSET-REGISTER |
| 13 | ไฟล์ซ้ำที่ root ของ repo ควรลบหรือเก็บ | ผลการตรวจ repository |
| 14 | ประเด็นที่ต้องทบทวนระหว่างหน้า Home ปัจจุบันกับข้อเสนอในเอกสารรอบที่สอง | การเปลี่ยนแปลงพร้อมกัน |
