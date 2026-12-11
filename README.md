# ARIT NET 11

เว็บไซต์และแพลตฟอร์มบริหารจัดการ **การประชุมเครือข่ายสำนักวิทยบริการและเทคโนโลยีสารสนเทศ 9 มทร. ครั้งที่ 11** โดยมหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา (RMUTL)

## ขอบเขตตามแผน

- **ผู้เข้าร่วมงาน** — เว็บไซต์ประชาสัมพันธ์ ลงทะเบียน โปรไฟล์และบัตรเข้างาน QR พร้อมรายการและความคืบหน้าการเยี่ยมชมบูธ
- **เจ้าหน้าที่และผู้สนับสนุน** — สแกน QR เพื่อเช็กอินและบันทึกการเยี่ยมชมบูธ พร้อมแดชบอร์ดสำหรับผู้สนับสนุน
- **ผู้จัดงาน** — ระบบหลังบ้านสำหรับจัดการผู้เข้าร่วมและกิจกรรม พร้อมวงล้อจับรางวัลสองประเภท ได้แก่ ผู้ที่ยืนยันการลงทะเบียน และผู้ที่ยืนยันการลงทะเบียนและเยี่ยมชมบูธที่กำหนดครบ กติการางวัลอยู่ระหว่างรอคณะกรรมการยืนยัน

เทคโนโลยีตามแผนคือ Next.js App Router สำหรับเว็บและ API, React, TypeScript, Tailwind CSS v4, MySQL, NGINX และ Docker

## เริ่มใช้งานในเครื่อง

ใช้ Node.js 20.9 ขึ้นไป แล้วติดตั้งและเปิดหน้า Home

```sh
npm ci
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000) ใช้ `npm run lint`, `npm run typecheck` และ `npm run build` เพื่อตรวจสอบโปรเจกต์

หน้าสาธารณะเรนเดอร์จากเซิร์ฟเวอร์เมื่อมีคำขอ แต่ละหน้ามี URL และ metadata ของตนเอง เช่น `/schedule`, `/venue` และ `/registration` ตั้ง `SITE_URL` เป็น origin สาธารณะก่อน `npm run build` และใช้ค่าเดียวกันตอน `npm run start` เพื่อให้ canonical, Open Graph, `/sitemap.xml` และ `/robots.txt` ใช้โดเมนเดียวกัน ค่าเริ่มต้นคือ `https://aritnet11.rmutl.ac.th` ตาม Master Plan

## สถานะและเอกสารใน repo

หน้า Home แสดงข้อมูลเบื้องต้นของงาน พร้อมสถานะรอประกาศสำหรับวันงาน สถานที่ และกำหนดการ หน้า `/registration` รองรับรายบุคคลและหลายคนในรายการเดียว มีขั้นรับทราบความเป็นส่วนตัวและตรวจทานก่อนส่ง [SRS ใน Notion](https://app.notion.com/p/41605edba4f881958f66fe6915ed0b4b)

คัดลอก [`.env.example`](.env.example) เป็น `.env` ที่ root ของโครงการเพื่อเก็บค่าของเครื่อง Git จะข้าม `.env` ตามการตั้งค่าใน `.gitignore`

ทดลองที่ `/registration?preview=1` ด้วยข้อมูลสมมติ โหมดนี้ทำงานในเบราว์เซอร์และจะล้างข้อมูลเมื่อจบการทดลอง สำหรับการรับข้อมูลจริง ให้ใช้คำสั่ง SQL ใน [`db/migrations/001_registration.sql`](db/migrations/001_registration.sql) กับฐานข้อมูล MySQL 8 ที่เตรียมไว้ แล้วกรอก `DATABASE_URL`, `REGISTRATION_NOTICE_URL` (HTTPS) และ `REGISTRATION_NOTICE_VERSION` ใน `.env` เมื่อพร้อมจึงตั้ง `REGISTRATION_OPEN=true`

การส่งจริงบันทึกรายการและผู้เข้าร่วมในธุรกรรมเดียว คืนเลขอ้างอิงและสถานะรอการยืนยัน ความต้องการส่งอีเมลยืนยันและออกบัตร QR อยู่ในงานถัดไป

Design System ได้แรงบันดาลใจจากโคมล้านนา ใช้ Navy และ Royal Blue เป็นสีหลัก ใช้ Cyan และ Gold เป็นสีเน้น และใช้ `#353940` สำหรับข้อความ ค่าสีและไฟล์โลโก้รอการยืนยันจากเจ้าของแบรนด์ก่อนใช้ผลิตสื่อจริง ภาพโคมในหน้า Home เป็นภาพประกอบที่สร้างด้วย AI

- [เอกสารอ้างอิง ARIT NET 11 Master Plan](docs/references/ARIT-NET-11-MASTER-PLAN.md)
- [การวิเคราะห์แบรนด์](docs/design-system/BRAND-ANALYSIS.md) และ [ทะเบียนไฟล์อ้างอิง](docs/design-system/BRAND-ASSET-REGISTER.md)
- [ชุดสี](docs/design-system/COLOR-TOKENS.md), [ตัวอักษร](docs/design-system/TYPOGRAPHY.md) และ [บันทึกการตัดสินใจด้านการออกแบบ](docs/design-system/DESIGN-DECISION-LOG.md)
- [CSS tokens](src/styles/tokens.css), [ค่าแบรนด์](src/config/brand.ts) และ [ค่าฟอนต์](src/config/fonts.ts)
