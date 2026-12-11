import { PublicInformationPage } from "@/components/public-information-page";
import { publicMetadata, publicRoutes } from "@/config/public-site";

const route = publicRoutes.speakers;
const description = "ติดตามรายชื่อวิทยากร สังกัด และหัวข้อบรรยายในการประชุม ARIT NET 11";

export const metadata = publicMetadata(route, description);

export default function SpeakersPage() {
  return (
    <PublicInformationPage route={route} description={description} status="รอประกาศรายชื่อวิทยากร" related={[publicRoutes.schedule, publicRoutes.about]}>
      <section>
        <h2 className="text-h2 font-semibold">หัวข้อและช่วงการบรรยาย</h2>
        <p className="mt-3 text-body text-text-muted">
          ผู้จัดงานอยู่ระหว่างรวบรวมข้อมูลวิทยากร หลังประกาศรายชื่อแล้ว สามารถดูเวลาบรรยายและห้องประชุมจากหน้ากำหนดการได้
        </p>
      </section>
    </PublicInformationPage>
  );
}
