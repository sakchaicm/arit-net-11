# ARIT NET 11 — ไฟล์โลโก้สำหรับเว็บไซต์

สถานะ: **PROPOSED — ยังไม่ผ่านการอนุมัติจากคณะกรรมการจัดงาน ARIT NET 11**

ไฟล์ชุดนี้แปลงเป็น vector จากภาพตัวอย่าง `design/Gemini_Generated_Image_iujkdkiujkdkiujk_0.png` (2048×2048, พื้นโปร่งใส) ด้วยการแยกชั้นสีและ trace อัตโนมัติ ไม่ใช่ master file จากผู้ออกแบบ เส้นโค้งอาจต่างจากต้นฉบับเล็กน้อย และสีไล่ระดับในจุดกลมถูกปรับเป็นสีทึบ เวอร์ชันพื้นเข้มสร้างโดยเปลี่ยนสีเส้นน้ำเงินเป็นขาวจาก vector ชุดเดียวกัน

| ไฟล์ | ใช้ที่ |
|---|---|
| `logo-lockup-on-light.svg` / `.png` / `@2x.png` | Header, เอกสาร, Admin (พื้นขาวหรือ neutral-50) |
| `logo-lockup-on-dark.svg` / `.png` / `@2x.png` | Footer, Hero, บัตร QR, Lucky Draw (พื้น navy-900 หรือ navy-950) |
| `logo-horizontal-on-light.svg` / `.png` / `@2x.png` | Lockup แนวนอน (ราว 3.9:1) สำหรับ Header และพื้นที่เตี้ย บนพื้นสว่าง |
| `logo-horizontal-on-dark.svg` / `.png` / `@2x.png` | Lockup แนวนอนบนพื้นเข้ม |
| `logo-symbol-on-light.svg` / `.png` | สัญลักษณ์โคมเดี่ยวบนพื้นสว่าง |
| `logo-symbol-on-dark.svg` / `.png` | สัญลักษณ์โคมเดี่ยวบนพื้นเข้ม |
| `favicon.svg`, `favicon.ico` (16/32/48) | ไอคอนแท็บ browser |
| `apple-touch-icon.png` (180) | ไอคอนบน iOS |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Web app manifest |
| `og-image.png` (1200×630) | ภาพแชร์ลิงก์ (Open Graph) |
| `site.webmanifest` | Manifest (อ้าง path `/brand/...`) |

สีที่วัดจากภาพ: เส้นและตัวอักษร `#183181`, ทอง `#F99E09`, ทองแดง `#98450D` พื้นของไอคอนและภาพแชร์ใช้ Brand Navy `#14234D`

ข้อจำกัด: ที่ขนาด 16px รายละเอียดของโคมอ่านไม่ออก ควรขอ simplified mark จากเจ้าของแบรนด์ (AST-04)

Lockup แนวนอนเป็นการจัดเรียงใหม่จากชิ้นส่วนของ vector ชุดเดียวกัน: ARiT และ NET อยู่บรรทัดเดียว เลข 11 ย่อเหลือราว 73% ข้อความ descriptor ย่อเหลือ 85% การจัดเรียงนี้เป็นข้อเสนอ ไม่มีในภาพตัวอย่าง
