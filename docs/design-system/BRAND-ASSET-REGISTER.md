# BRAND-ASSET-REGISTER — ARIT NET 11

| | |
|---|---|
| เวอร์ชัน | 0.2 (Draft) |
| วันที่ | 2026-12-10, ปรับปรุง 2026-12-11 |
| สถานะ | ทะเบียนเริ่มต้น — **ยังไม่มี asset ใดมีสถานะ Approved** |

## นิยามสถานะ

| สถานะ | ความหมาย |
|---|---|
| `REFERENCE-ONLY` | ภาพอ้างอิงเพื่อการวิเคราะห์ ห้ามใช้ใน production |
| `PROPOSED` | ข้อเสนอจากงาน Design System รอการพิจารณา |
| `IN-REVIEW` | ส่งคณะกรรมการแล้ว รอผล |
| `APPROVED` | คณะกรรมการจัดงาน ARIT NET 11 อนุมัติ (ต้องระบุผู้อนุมัติและวันที่) |
| `REQUESTED` | ยังไม่มีไฟล์ ต้องขอจากเจ้าของ brand |

---

## 1. ภาพอ้างอิงที่ได้รับ

ที่มา: ผู้ใช้ส่งผ่านแชต วันที่ 2026-12-10 · ผู้สร้าง/เจ้าของลิขสิทธิ์ต้นทาง: **ไม่ทราบ — ต้องระบุ**
ไฟล์เก็บที่ `docs/design-system/references/` โดยไม่แก้ไขเนื้อหาภาพ (เปลี่ยนเฉพาะชื่อไฟล์ให้สื่อความหมาย)

| รหัส | ชื่อไฟล์เดิม | ไฟล์ใน repo | ขนาด (px) | SHA-256 (16 ตัวแรก) | เนื้อหา | สถานะ |
|---|---|---|---|---|---|---|
| REF-01 | IMG_7075.jpeg | `IMG_7075-brand-moodboard.jpg` | 2576×1449 | `3dd63aa34e286171` | Brand Moodboard | REFERENCE-ONLY |
| REF-02 | IMG_7069.jpeg | `IMG_7069-logo-on-navy.jpg` | 2048×2048 | `dfbd3d2ef4fefe17` | Logo บนพื้น Navy | REFERENCE-ONLY |
| REF-03 | IMG_7070.jpeg | `IMG_7070-logo-on-white.jpg` | 2048×2048 | `605f9faba8f7dd43` | Logo บนพื้นขาว | REFERENCE-ONLY |
| REF-04 | IMG_7078.jpeg | `IMG_7078-polo-shirt.jpg` | 2336×1752 | `7b3fa8f491192147` | เสื้อโปโล | REFERENCE-ONLY |
| REF-05 | IMG_7064.jpeg | `IMG_7064-tote-bag.jpg` | 2336×1752 | `1a5891cd29466851` | Tote bag | REFERENCE-ONLY |
| REF-06 | IMG_7065.jpeg | `IMG_7065-tumbler.jpg` | 2336×1752 | `7c936799f1f15e22` | Tumbler | REFERENCE-ONLY |
| REF-07 | IMG_7081.jpeg | `IMG_7081-lanyard-badge.jpg` | 2336×1752 | `ed1da4ada591832b` | Badge + Lanyard | REFERENCE-ONLY |
| REF-08 | IMG_7080.jpeg | `IMG_7080-rollup-banner.jpg` | 2336×1752 | `a6e9058eff1e2ed4` | Roll-up banner | REFERENCE-ONLY |

**ข้อจำกัดของภาพชุดนี้**
- เป็น raster JPEG ทั้งหมด ไม่มี vector → ใช้เป็นโลโก้ใน production ไม่ได้ (ขอบไม่คม, มี compression artifact, ไม่มีพื้นโปร่งใส)
- REF-04 ถึง REF-08 มีลักษณะเป็น mockup เชิงแนวคิด ไม่ใช่ภาพชิ้นงานจริง
- Brief ระบุ 5 ภาพ (REF-01 ถึง REF-05); REF-06 ถึง REF-08 ได้รับเพิ่ม

---

## 2. Asset ที่ต้องขอจากเจ้าของ Brand

| รหัส | Asset | รูปแบบที่ต้องการ | ใช้ที่ | สถานะ |
|---|---|---|---|---|
| AST-01 | Logo lockup แนวนอน — on light | SVG + PDF/AI | Public header, เอกสาร, Admin | REQUESTED |
| AST-02 | Logo lockup แนวนอน — on dark | SVG | Hero, Footer, Lucky Draw, QR Pass | REQUESTED |
| AST-03 | Symbol (โคม) แยกเดี่ยว | SVG | Loading, empty state, watermark | REQUESTED |
| AST-04 | Simplified mark สำหรับขนาดเล็ก | SVG, PNG 512/192/32/16 | Favicon, app icon, navbar มือถือ | REQUESTED |
| AST-05 | Logo ขาวล้วน / สีเดียว | SVG | พื้นภาพถ่าย, งานพิมพ์สีเดียว | REQUESTED |
| AST-06 | Pattern ลายวงจร–โคม (ซ้าย/ขวา) | SVG แยกชิ้น | Hero, divider, backdrop ดิจิทัล | REQUESTED |
| AST-07 | แถบลายข้าวหลามตัด | SVG (tileable) | Divider, ขอบ QR Pass | REQUESTED |
| AST-08 | ค่าสีทางการ | HEX, RGB, CMYK, Pantone | Token | REQUESTED |
| AST-09 | คู่มือการใช้โลโก้ (clear space, min size, ข้อห้าม) | PDF | Brand Guidelines | REQUESTED |
| AST-10 | ตรา RMUTL และตรา มทร. อีก 8 แห่ง พร้อมเงื่อนไขการใช้ | SVG | Footer, หน้า Sponsors/Partners | REQUESTED |
| AST-11 | OG image / social share | PNG 1200×630 | Public website metadata | REQUESTED (หรือสร้างหลังได้ AST-01) |

> ห้ามสร้าง AST-01 ถึง AST-07 ขึ้นเองด้วยการวาดใหม่หรือ trace จากภาพอ้างอิง
> ระหว่างรอ ให้ UI ใช้ภาพ REF-02/REF-03 เป็น placeholder ที่ติดป้าย "placeholder" ใน code เท่านั้น

---

## 3. Asset ที่งาน Design System เสนอ

| รหัส | รายการ | ไฟล์ | สถานะ |
|---|---|---|---|
| DS-01 | Color tokens v0.1 | `src/styles/tokens.css`, `COLOR-TOKENS.md` | PROPOSED |
| DS-02 | Typography scale + font pairing v0.1 | `src/config/fonts.ts`, `TYPOGRAPHY.md` | PROPOSED |
| DS-03 | Typed brand config | `src/config/brand.ts` | PROPOSED |
| DS-04 | Brand analysis | `BRAND-ANALYSIS.md` | PROPOSED |
| DS-05 | Brand guidelines ชั่วคราวสำหรับ digital | `BRAND-GUIDELINES.md` | PROPOSED |
| DS-06 | Spacing และ layout 4 แบบ | `SPACING-AND-LAYOUT.md` | PROPOSED |
| DS-07 | Specification ของ 8 หน้าจอ | `UI-UX-SPECIFICATION.md` | PROPOSED |
| DS-08 | Component inventory (34 + 2 brand slot) | `COMPONENT-INVENTORY.md` | PROPOSED |
| DS-09 | Responsive standard | `RESPONSIVE-STANDARD.md` | PROPOSED |
| DS-10 | Accessibility standard | `ACCESSIBILITY-STANDARD.md` | PROPOSED |

### ไฟล์ที่ยังไม่ได้ขึ้นทะเบียน

โฟลเดอร์ `design/` ใน working copy มีภาพ `Gemini_Generated_Image_*` ที่อยู่นอกชุดไฟล์ใน Git จึงต้องยืนยันที่มา สิทธิ์การใช้ และสถานะอนุมัติก่อนเพิ่มในทะเบียนหรือใช้ใน production

หน้า Home ใช้ [ภาพประกอบโคมล้านนา](../../public/images/lanna-lantern.webp) ที่สร้างด้วย AI ภาพประกอบนี้ยังรอการพิจารณาสำหรับการใช้ในงานจริง ดู `DESIGN-DECISION-LOG.md` ส่วน “การเปลี่ยนแปลงพร้อมกัน”

---

## 4. บันทึกการอนุมัติ

| วันที่ | รายการ | ผู้อนุมัติ | มติ | หมายเหตุ |
|---|---|---|---|---|
| — | — | — | — | ยังไม่มีการอนุมัติ |
