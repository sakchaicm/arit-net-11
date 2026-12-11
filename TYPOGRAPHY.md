# TYPOGRAPHY — ARIT NET 11

| | |
|---|---|
| เวอร์ชัน | 0.1 (Draft) |
| วันที่ | 2026-12-10 |
| สถานะ | **PROPOSED — เป็นข้อเสนอสำหรับ digital เท่านั้น ยังไม่ผ่านการอนุมัติ** |
| Implementation | `src/config/fonts.ts`, `src/styles/tokens.css` |

> ภาพอ้างอิงไม่มีข้อความภาษาไทย และไม่สามารถระบุชื่อฟอนต์ของโลโก้ได้
> ฟอนต์ด้านล่างจึงเป็น **ฟอนต์สำหรับ UI** ที่เลือกให้เข้ากับบุคลิกของ wordmark ไม่ใช่ฟอนต์ของโลโก้
> ห้ามพิมพ์คำว่า "ARIT NET 11" ด้วยฟอนต์เหล่านี้เพื่อใช้แทนโลโก้

---

## 1. Font Pairing ที่แนะนำ

| บทบาท | ฟอนต์ | ครอบคลุม | เหตุผล |
|---|---|---|---|
| **Display / Heading** | **Anuphan** | ไทย + Latin | ไทยแบบ loopless ร่วมสมัย โครงเรขาคณิต เข้ากับ wordmark; variable weight 100–700 |
| **Body / UI (ไทย)** | **Noto Sans Thai** | ไทย | ไทยแบบมีหัว (looped) อ่านง่ายในข้อความยาวและฟอร์ม; variable 100–900 |
| **Body / UI (Latin) และตัวเลข** | **Inter** | Latin | ตัวเลข tabular, แยก 0/O และ 1/l/I ชัด เหมาะกับ dashboard และรหัส QR |

ทั้งสามเป็น open-source (SIL OFL) โหลดผ่าน `next/font/google` แบบ self-host ได้ ควรตรวจ license และรายชื่อ weight ล่าสุดอีกครั้งก่อนใช้งานจริง

### Font stack
```css
--font-display: "Anuphan", "Noto Sans Thai", system-ui, sans-serif;
--font-sans:    "Inter", "Noto Sans Thai", system-ui, sans-serif;
--font-numeric: "Inter", ui-sans-serif, system-ui, sans-serif;
```
`--font-sans` วาง Inter ก่อน เพื่อให้ **ตัวอักษร Latin และตัวเลขมาจาก Inter เสมอ** ส่วนอักษรไทยจะ fallback ไปที่ Noto Sans Thai โดยอัตโนมัติ → ตัวเลขหน้าตาเดียวกันทั้งระบบ

### ทางเลือกสำรอง (ถ้าต้องการฟอนต์ตระกูลเดียว)
**IBM Plex Sans Thai** (หรือ Looped) ใช้ทั้ง heading และ body — บุคลิกเป็นทางการ/เทคนิคมากขึ้น ดูแลง่ายกว่า แต่ไม่มี variable font และโทนล้านนาร่วมสมัยน้อยกว่า

---

## 2. Type Scale

หน่วย `rem` (1rem = 16px) รูปแบบ: ขนาด / line-height

| Style | Desktop (≥ 1024px) | Mobile (< 640px) | Font | Weight | Tracking |
|---|---|---|---|---|---|
| **Display** | 4rem / 1.2 (64px) | 2.5rem / 1.25 (40px) | display | 700 | 0 |
| **H1** | 2.5rem / 1.25 (40px) | 2rem / 1.3 (32px) | display | 700 | 0 |
| **H2** | 2rem / 1.3 (32px) | 1.625rem / 1.35 (26px) | display | 600 | 0 |
| **H3** | 1.5rem / 1.4 (24px) | 1.375rem / 1.4 (22px) | display | 600 | 0 |
| **H4** | 1.25rem / 1.5 (20px) | 1.125rem / 1.5 (18px) | display | 600 | 0 |
| **H5** | 1.125rem / 1.5 (18px) | 1rem / 1.5 (16px) | sans | 600 | 0 |
| **H6** | 1rem / 1.5 (16px) | 0.875rem / 1.5 (14px) | sans | 600 | 0 |
| **Body Large** | 1.125rem / 1.75 (18px) | เท่าเดิม | sans | 400 | 0 |
| **Body** | 1rem / 1.75 (16px) | เท่าเดิม | sans | 400 | 0 |
| **Body Small** | 0.875rem / 1.7 (14px) | เท่าเดิม | sans | 400 | 0 |
| **Label** | 0.875rem / 1.45 (14px) | เท่าเดิม | sans | 500 | 0 |
| **Caption** | 0.8125rem / 1.55 (13px) | เท่าเดิม | sans | 400 | 0 |
| **Overline** (Latin เท่านั้น) | 0.75rem / 1.5 (12px) | เท่าเดิม | sans | 600 | 0.08em, uppercase |
| **Button L** | 1rem / 1.5 | เท่าเดิม | sans | 600 | 0 |
| **Button M / S** | 0.875rem / 1.45 | เท่าเดิม | sans | 600 | 0 |

ระหว่าง 640–1023px ใช้ `clamp()` ไล่ขนาดสำหรับ Display, H1, H2 (ดู `tokens.css`)

### Numeric — Dashboard และ Stage

| Style | ขนาด | Weight | Feature |
|---|---|---|---|
| **KPI Large** (StatCard) | 2.25rem / 1.15 (36px) | 600 | `tabular-nums` |
| **KPI Medium** | 1.5rem / 1.2 (24px) | 600 | `tabular-nums` |
| **Table numeric** | 0.875rem / 1.45 | 400–500 | `tabular-nums`, ชิดขวา |
| **Pass code** (รหัสบน QR Pass) | 1.125rem / 1.4 | 600 | `tabular-nums`, tracking 0.04em |
| **Stage Winner** (Lucky Draw เต็มจอ) | `clamp(3rem, 7vw, 8rem)` / 1.2 | 700 (display) | — |
| **Stage Number** (เลขผู้โชคดี) | `clamp(4rem, 10vw, 11rem)` / 1 | 700 (numeric) | `tabular-nums` |

Stage type ออกแบบให้อ่านได้จากระยะไกลบนจอ projector/LED ขนาดจริงต้องทดสอบในสถานที่ `[ต้องทดสอบหน้างาน]`

---

## 3. กฎเฉพาะภาษาไทย

1. **Line-height ไม่ต่ำกว่า 1.5 สำหรับ body และ 1.2 สำหรับ heading** — สระบน/ล่างและวรรณยุกต์ซ้อนชั้น (เช่น "ผู้", "ที่นั่ง", "ปฏิบัติ") จะถูกตัดถ้า line-height แคบ
2. **ไม่ใช้ letter-spacing ติดลบหรือบวกกับข้อความไทย** — ทำให้สระ/วรรณยุกต์เคลื่อนจากตำแหน่ง
3. **ไม่ใช้ `uppercase` กับข้อความที่อาจเป็นภาษาไทย** — Overline ใช้กับ Latin เท่านั้น
4. **ไม่ใช้ตัวเอียง (italic)** กับภาษาไทย; เน้นด้วย weight 600 แทน
5. **ขนาดต่ำสุด 13px** สำหรับข้อความไทย (12px ใช้ได้เฉพาะ Latin/ตัวเลข)
6. **Weight ต่ำสุด 400** สำหรับ body; ไม่ใช้ Thin/Light กับข้อความที่ต้องอ่าน
7. **การตัดคำ:** ใช้ `lang="th"` ที่ `<html>` เพื่อให้ browser ตัดคำไทยได้ถูกต้อง, `word-break: normal`, `overflow-wrap: anywhere` เฉพาะข้อความที่อาจยาวไม่มีช่องว่าง (อีเมล, URL)
8. **ใช้เลขอารบิก (0–9)** ทั้งระบบ ไม่ใช้เลขไทย เพื่อความสม่ำเสมอกับ QR code, ตาราง และรายงาน `[ต้องยืนยันกับผู้จัด]`
9. **ความยาวบรรทัด:** 45–75 ตัวอักษรสำหรับเนื้อหา (`max-width: 68ch` โดยประมาณ)
10. ชื่อ–นามสกุลผู้เข้าร่วมบน QR Pass และ Winner Announcement ต้องรองรับ **ทั้งไทยและอังกฤษ และชื่อยาว** — ใช้การย่อขนาดแบบขั้นบันไดหรือขึ้น 2 บรรทัด ห้ามตัดด้วย ellipsis

---

## 4. Responsive Typography

| Breakpoint | พฤติกรรม |
|---|---|
| < 640px | ใช้คอลัมน์ Mobile; Body คงที่ 16px (ไม่ลดลง เพื่อป้องกัน iOS zoom ในช่อง input) |
| 640–1023px | Display/H1/H2 ไล่ขนาดด้วย `clamp()` |
| ≥ 1024px | ใช้คอลัมน์ Desktop |
| Stage (≥ 1920px เต็มจอ) | ใช้ Stage scale ที่อิง `vw` |

- รองรับการขยายข้อความ 200% โดยไม่สูญเสียเนื้อหา (WCAG 1.4.4) → ใช้ `rem` ทั้งหมด ไม่กำหนดความสูงตายตัวให้ container ที่มีข้อความ
- รองรับ text spacing override (WCAG 1.4.12)

---

## 5. การโหลดฟอนต์

- ใช้ `next/font/google` (self-host อัตโนมัติ, ไม่เรียก Google ตอน runtime) พร้อม `display: "swap"`
- subset: `thai` + `latin`
- Weight ที่โหลด: Anuphan 600, 700 · Noto Sans Thai 400, 500, 600 · Inter 400, 500, 600, 700 (variable font จะรวมอยู่ในไฟล์เดียว)
- หน้า Lucky Draw ที่ใช้ offline/เครือข่ายหน้างานไม่เสถียร: ฟอนต์ถูก bundle มากับ build อยู่แล้ว ไม่ต้องพึ่ง CDN

---

## 6. รายการรอยืนยัน

- ผู้จัดมีฟอนต์ไทยที่กำหนดสำหรับสื่อสิ่งพิมพ์แล้วหรือไม่ (ถ้ามี ควรใช้ตระกูลเดียวกันใน digital)
- การเลือกระหว่าง Pairing หลัก (Anuphan + Noto Sans Thai + Inter) กับทางเลือกสำรอง (IBM Plex Sans Thai)
- นโยบายเลขอารบิก/เลขไทย
- ขนาด Stage type หลังทดสอบกับจอจริง
