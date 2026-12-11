import { PublicInformationPage } from "@/components/public-information-page";
import { publicMetadata, publicRoutes } from "@/config/public-site";

const route = publicRoutes.schedule;
const description = "ติดตามวัน เวลา ห้องประชุม และกิจกรรมของ ARIT NET 11 เมื่อผู้จัดงานประกาศกำหนดการ";

export const metadata = publicMetadata(route, description);

export default function SchedulePage() {
  return (
    <PublicInformationPage route={route} description={description} status="รอประกาศกำหนดการ" related={[publicRoutes.speakers, publicRoutes.venue, publicRoutes.registration]}>
      <section>
        <h2 className="text-h2 font-semibold">รายละเอียดในกำหนดการ</h2>
        <p className="mt-3 text-body text-text-muted">
          ประกาศกำหนดการจะระบุเวลาเริ่มและสิ้นสุดของแต่ละช่วง หัวข้อกิจกรรม และห้องประชุม เพื่อให้ผู้เข้าร่วมวางแผนการเดินทางและเลือกกิจกรรมได้
        </p>
      </section>
    </PublicInformationPage>
  );
}
