import { PublicInformationPage } from "@/components/public-information-page";
import { publicMetadata, publicRoutes } from "@/config/public-site";

const route = publicRoutes.venue;
const description = "ติดตามประกาศสถานที่จัดงาน ARIT NET 11 ที่อยู่ และรายละเอียดการเดินทางสำหรับผู้เข้าร่วม";

export const metadata = publicMetadata(route, description);

export default function VenuePage() {
  return (
    <PublicInformationPage route={route} description={description} status="รอประกาศสถานที่จัดงาน" related={[publicRoutes.schedule, publicRoutes.contact]}>
      <section>
        <h2 className="text-h2 font-semibold">ข้อมูลสำหรับวางแผนเดินทาง</h2>
        <p className="mt-3 text-body text-text-muted">
          มหาวิทยาลัยเทคโนโลยีราชมงคลล้านนาเป็นเจ้าภาพ ที่อยู่จัดงาน จุดเช็กอิน และเส้นทางจะเผยแพร่ที่หน้านี้เมื่อผู้จัดยืนยันแล้ว
        </p>
      </section>
    </PublicInformationPage>
  );
}
