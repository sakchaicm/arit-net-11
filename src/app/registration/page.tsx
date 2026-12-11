import { PublicInformationPage } from "@/components/public-information-page";
import { publicMetadata, publicRoutes } from "@/config/public-site";

const route = publicRoutes.registration;
const description = "ดูสถานะการลงทะเบียน ARIT NET 11 และขั้นตอนตามแผนสำหรับการลงทะเบียนรายบุคคลหรือผ่านผู้ประสานงานมหาวิทยาลัย";

export const metadata = publicMetadata(route, description);

export default function RegistrationPage() {
  return (
    <PublicInformationPage route={route} description={description} status="ยังไม่เปิดลงทะเบียน" related={[publicRoutes.about, publicRoutes.schedule, publicRoutes.contact]}>
      <section>
        <h2 className="text-h2 font-semibold">ขั้นตอนตามแผน</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-6 text-body text-text-muted">
          <li>กรอกข้อมูลผู้เข้าร่วมตามรูปแบบการลงทะเบียนที่ผู้จัดประกาศ</li>
          <li>ตรวจสอบข้อมูลและยืนยันการลงทะเบียนผ่านอีเมล</li>
          <li>เปิดบัตร QR หลังยืนยันสำเร็จเพื่อใช้เช็กอินหน้างาน</li>
        </ol>
        <p className="mt-4 text-body-sm text-text-muted">วันเปิดรับและเงื่อนไขการลงทะเบียนแบบกลุ่มอยู่ระหว่างการยืนยันจากผู้จัดงาน</p>
      </section>
    </PublicInformationPage>
  );
}
