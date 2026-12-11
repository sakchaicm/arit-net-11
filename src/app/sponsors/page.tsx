import { PublicInformationPage } from "@/components/public-information-page";
import { publicMetadata, publicRoutes } from "@/config/public-site";

const route = publicRoutes.sponsors;
const description = "ติดตามรายชื่อผู้สนับสนุนและข้อมูลบูธกิจกรรม ARIT NET 11 สำหรับวางแผนการเยี่ยมชมในวันงาน";

export const metadata = publicMetadata(route, description);

export default function SponsorsPage() {
  return (
    <PublicInformationPage route={route} description={description} status="รอประกาศข้อมูลผู้สนับสนุน" related={[publicRoutes.schedule, publicRoutes.venue, publicRoutes.contact]}>
      <section>
        <h2 className="text-h2 font-semibold">บูธกิจกรรม</h2>
        <p className="mt-3 text-body text-text-muted">
          เมื่อผู้จัดยืนยันรายชื่อและตำแหน่งบูธแล้ว จะเผยแพร่ข้อมูลให้ผู้เข้าร่วมวางแผนเยี่ยมชมและสอบถามรายละเอียดกับผู้แทนบูธในวันงาน
        </p>
      </section>
    </PublicInformationPage>
  );
}
