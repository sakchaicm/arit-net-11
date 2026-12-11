import { RegistrationForm } from "@/app/registration/registration-form";
import { PublicInformationPage } from "@/components/public-information-page";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getRegistrationSettings } from "@/modules/registration/settings";

const route = publicRoutes.registration;
const description = "ลงทะเบียน ARIT NET 11 รายบุคคลหรือเพิ่มผู้เข้าร่วมหลายคนในรายการเดียว พร้อมตรวจทานข้อมูลก่อนส่ง";

export const metadata = publicMetadata(route, description);

export default async function RegistrationPage({ searchParams }: { searchParams: Promise<{ preview?: string | string[] }> }) {
  const preview = (await searchParams).preview === "1";
  const settings = getRegistrationSettings();
  const notice = settings && !preview ? { url: settings.noticeUrl, version: settings.noticeVersion } : null;

  return (
    <PublicInformationPage route={route} description={description} status={preview ? "โหมดทดลอง" : settings ? "เปิดรับลงทะเบียน" : "ยังไม่เปิดลงทะเบียน"} related={[publicRoutes.about, publicRoutes.schedule, publicRoutes.contact]}>
      {settings || preview ? (
        <div className="max-w-xl"><RegistrationForm notice={notice} /></div>
      ) : (
        <section className="max-w-xl rounded-lg border border-border p-5 sm:p-7">
          <h2 className="text-h2 font-semibold">ติดตามประกาศเปิดรับ</h2>
          <p className="mt-3 text-body text-text-muted">ผู้จัดงานจะแจ้งวันเปิดรับและเงื่อนไขการลงทะเบียนที่หน้านี้ ระหว่างนี้สามารถลองกรอกและตรวจทานแบบฟอร์มด้วยข้อมูลสมมติได้</p>
          <a href={`${route.path}?preview=1`} className="button button-primary mt-4 inline-flex">ทดลองกรอกแบบฟอร์ม</a>
        </section>
      )}
    </PublicInformationPage>
  );
}
