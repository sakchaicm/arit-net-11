# ARIT NET 11

เว็บไซต์และแพลตฟอร์มบริหารจัดการ **การประชุมเครือข่ายสำนักวิทยบริการและเทคโนโลยีสารสนเทศ 9 มทร. ครั้งที่ 11** โดยมหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา (RMUTL)

## ขอบเขตตามแผน

- **ผู้เข้าร่วมงาน** — เว็บไซต์ประชาสัมพันธ์ ลงทะเบียน โปรไฟล์และบัตรเข้างาน QR พร้อมรายการและความคืบหน้าการเยี่ยมชมบูธ
- **เจ้าหน้าที่และผู้สนับสนุน** — สแกน QR เพื่อเช็กอินและบันทึกการเยี่ยมชมบูธ พร้อมแดชบอร์ดสำหรับผู้สนับสนุน
- **ผู้จัดงาน** — ระบบหลังบ้านสำหรับจัดการผู้เข้าร่วมและกิจกรรม พร้อมวงล้อจับรางวัลสองประเภท ได้แก่ ผู้ที่ยืนยันการลงทะเบียน และผู้ที่ยืนยันการลงทะเบียนและเยี่ยมชมบูธที่กำหนดครบ กติการางวัลอยู่ระหว่างรอคณะกรรมการยืนยัน

เว็บใช้ Next.js App Router, React, TypeScript และ Tailwind CSS v4 โดยแอปเชื่อม MySQL จากฝั่งเซิร์ฟเวอร์และเตรียมเผยแพร่ผ่าน Vercel

## แผนผังสถาปัตยกรรมระบบ

แผนผังแสดงเส้นทางจากเบราว์เซอร์ผ่าน Next.js SSR และ Server Action ไปยังฐานข้อมูลลงทะเบียน พร้อมสถานะระบบเข้าสู่ระบบและการเผยแพร่บน Vercel

![แผนผังสถาปัตยกรรม ARIT NET 11 แสดงการเรนเดอร์หน้าเว็บ การบันทึกข้อมูลลงทะเบียน และสถานะการเผยแพร่](docs/architecture/arit-net-11-system-architecture.png)

[เปิดแผนผัง HTML แบบออฟไลน์](docs/architecture/arit-net-11-system-architecture.html) · [ดาวน์โหลดภาพ PNG](docs/architecture/arit-net-11-system-architecture.png)

## เริ่มใช้งานในเครื่อง

ใช้ Node.js 24 รันแอปในเครื่องได้โดยตรง

```sh
npm ci
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000) ใช้ `npm run lint`, `npm run typecheck` และ `npm run build` เพื่อตรวจสอบโปรเจกต์

หน้าเว็บสาธารณะและโหมดทดลอง `/registration?preview=1` เปิดได้ทันที หากต้องการทดสอบการบันทึกข้อมูล ให้ใช้ MySQL ที่ติดตั้งในเครื่องหรือเซิร์ฟเวอร์ MySQL สำหรับทดสอบ แล้วตั้ง `DATABASE_URL` ใน `.env` ดูขั้นตอนตั้งค่าฐานข้อมูลด้านล่าง

หน้าสาธารณะเรนเดอร์จากเซิร์ฟเวอร์เมื่อมีคำขอ แต่ละหน้ามี URL และ metadata ของตนเอง เช่น `/schedule`, `/venue` และ `/registration`

## Deploy บน Vercel

ตอนนี้ [`vercel.json`](vercel.json) พักการ deploy อัตโนมัติจาก `main` ไว้ ใช้ขั้นตอนต่อไปเมื่อพร้อมเผยแพร่เว็บไซต์ [การตั้งค่า Git ของ Vercel](https://vercel.com/docs/project-configuration/git-configuration#gitdeploymentenabled)

1. Import repo `rmutl-arit/arit-net-11` จาก GitHub เลือก root ของ repo และตั้ง Production Branch เป็น `main` โดยใช้ Next.js preset จาก [`vercel.json`](vercel.json)
2. ตั้ง `SITE_URL` เป็น HTTPS origin ของโดเมนจริงใน Vercel หากยังใช้ `vercel.app` สามารถเว้นไว้เพื่อใช้ `VERCEL_PROJECT_PRODUCTION_URL` ซึ่ง Vercel ส่งให้ทั้ง build และ runtime ค่าเดียวกันใช้กับ canonical, Open Graph, `/sitemap.xml` และ `/robots.txt` [Vercel System Environment Variables](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_project_production_url)
3. ตั้ง `REGISTRATION_OPEN=false` หรือเว้นไว้เพื่อปิดรับลงทะเบียน ส่วน `DATABASE_URL`, `REGISTRATION_NOTICE_URL` และ `REGISTRATION_NOTICE_VERSION` ให้เพิ่มผ่าน Vercel Environment Variables เมื่อเตรียมเปิดรับจริง แยกค่าของ Preview และ Production [Vercel Environment Variables](https://vercel.com/docs/environment-variables)
4. รัน [MySQL migration](db/migrations/001_registration.sql) กับฐานข้อมูลเป้าหมายก่อนเปิดรับลงทะเบียน แยกขั้นตอน migration ออกจากการ build และ deploy แอป
5. เมื่อต้องการให้การ push ไป `main` เริ่ม deploy อัตโนมัติ ให้ลบค่า `git.deploymentEnabled.main` ออกจาก `vercel.json`

## สถานะและเอกสารใน repo

หน้า Home แสดงข้อมูลเบื้องต้นของงาน พร้อมสถานะรอประกาศสำหรับวันงาน สถานที่ และกำหนดการ หน้า `/registration` รองรับรายบุคคลและหลายคนในรายการเดียว มีขั้นรับทราบความเป็นส่วนตัวและตรวจทานก่อนส่ง [SRS ใน Notion](https://app.notion.com/p/41605edba4f881958f66fe6915ed0b4b)

คัดลอก [`.env.example`](.env.example) เป็น `.env` ที่ root ของโครงการเพื่อเก็บค่าของเครื่อง Git จะข้าม `.env` ตามการตั้งค่าใน `.gitignore`

ทดลองที่ `/registration?preview=1` ด้วยข้อมูลสมมติ โหมดนี้ทำงานในเบราว์เซอร์และจะล้างข้อมูลเมื่อจบการทดลอง สำหรับการรับข้อมูลจริง ให้ใช้คำสั่ง SQL ใน [`db/migrations/001_registration.sql`](db/migrations/001_registration.sql) กับฐานข้อมูล MySQL 8 ที่เตรียมไว้ แล้วกรอก `DATABASE_URL`, `REGISTRATION_NOTICE_URL` (HTTPS) และ `REGISTRATION_NOTICE_VERSION` ใน `.env` เมื่อพร้อมจึงตั้ง `REGISTRATION_OPEN=true`

การส่งจริงบันทึกรายการและผู้เข้าร่วมในธุรกรรมเดียว คืนเลขอ้างอิงและสถานะรอการยืนยัน ความต้องการส่งอีเมลยืนยันและออกบัตร QR อยู่ในงานถัดไป

Design System ได้แรงบันดาลใจจากโคมล้านนา ใช้ Navy และ Royal Blue เป็นสีหลัก ใช้ Cyan และ Gold เป็นสีเน้น และใช้ `#353940` สำหรับข้อความ ค่าสีและไฟล์โลโก้รอการยืนยันจากเจ้าของแบรนด์ก่อนใช้ผลิตสื่อจริง ภาพโคมในหน้า Home เป็นภาพประกอบที่สร้างด้วย AI

- [เอกสารอ้างอิง ARIT NET 11 Master Plan](docs/references/ARIT-NET-11-MASTER-PLAN.md)
- [แบบออกแบบฐานข้อมูลทุกโมดูล](docs/architecture/ARIT-NET-11-DATABASE-DESIGN.md), [พจนานุกรมข้อมูลและกรณีตรวจรับ](docs/architecture/ARIT-NET-11-DATABASE-DICTIONARY.md) และ [คำศัพท์ของระบบ](GLOSSARY.md)
- [การวิเคราะห์แบรนด์](docs/design-system/BRAND-ANALYSIS.md) และ [ทะเบียนไฟล์อ้างอิง](docs/design-system/BRAND-ASSET-REGISTER.md)
- [ชุดสี](docs/design-system/COLOR-TOKENS.md), [ตัวอักษร](docs/design-system/TYPOGRAPHY.md) และ [บันทึกการตัดสินใจด้านการออกแบบ](docs/design-system/DESIGN-DECISION-LOG.md)
- [CSS tokens](src/styles/tokens.css), [ค่าแบรนด์](src/config/brand.ts) และ [ค่าฟอนต์](src/config/fonts.ts)
