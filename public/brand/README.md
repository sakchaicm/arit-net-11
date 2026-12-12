# ARIT NET 11 — ไฟล์โลโก้และภาพสำหรับเว็บไซต์

สถานะ: **PROPOSED — ยังไม่ผ่านการอนุมัติจากคณะกรรมการจัดงาน ARIT NET 11**

ปรับปรุง 2026-12-12: เปลี่ยนโลโก้หลักเป็นแบบแนวนอนชุดใหม่ (ข้อความ "9 RAJAMANGALA UNIVERSITY" ตัวพิมพ์ใหญ่) ตามภาพ `Gemini_Generated_Image_s6bfjns6bfjns6bf_1.jpg` ไฟล์ทั้งหมดแปลงเป็น vector จากภาพพื้นขาวด้วยการแยกชั้นสีและ trace อัตโนมัติ ไม่ใช่ master file จากผู้ออกแบบ เวอร์ชันพื้นเข้มสร้างโดยเปลี่ยนเส้นและตัวอักษรสีน้ำเงินเป็นขาวจาก vector ชุดเดียวกัน ไม่ได้ trace จากภาพพื้น Navy

| ไฟล์ | ใช้ที่ |
|---|---|
| `logo-primary-on-light.svg` / `.png` / `@2x.png` | โลโก้หลักบนพื้นสว่าง (สัดส่วนราว 2.66:1) |
| `logo-primary-on-dark.svg` / `.png` / `@2x.png` | โลโก้หลักบนพื้น navy-900 หรือ navy-950 |
| `logo-horizontal-on-light.*` / `logo-horizontal-on-dark.*` | สำเนาของโลโก้หลักในชื่อไฟล์เดิม เพื่อให้ code ที่อ้างชื่อเดิมได้โลโก้ใหม่ทันที |
| `logo-symbol-on-light.svg` / `.png`, `logo-symbol-on-dark.svg` / `.png` | สัญลักษณ์โคมเดี่ยว (จากโลโก้ชุดใหม่) |
| `favicon.svg`, `favicon.ico` (16/32/48) | ไอคอนแท็บ browser |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | ไอคอนบนมือถือและ web app manifest |
| `og-image.png` (1200×630) | ภาพแชร์ลิงก์ |
| `hero-bg.jpg` | พื้นหลัง Hero หน้าแรก |
| `page-banner-left.webp`, `page-banner-right.webp` | ลวดลายแถบหัวของหน้าย่อย |
| `site.webmanifest` | Manifest |

**เลิกใช้:** `logo-lockup-on-light.*` และ `logo-lockup-on-dark.*` (แบบซ้อนสองบรรทัดชุดเดิม) ใช้ตัวอักษรคนละแบบกับโลโก้หลักชุดนี้ ไม่ควรใช้คู่กัน

สีที่วัดจากภาพ: ตัวอักษร `#101E4A`, เส้นโคม `#15286B`, เลข 11 `#152A76`, ทอง `#F5990D`, ทองแดง `#984309` พื้นของไอคอนและภาพแชร์ใช้ Brand Navy `#14234D`

ข้อจำกัด: ที่ขนาด 16px รายละเอียดของโคมอ่านไม่ออก
