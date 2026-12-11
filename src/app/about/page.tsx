import { PublicInformationPage } from "@/components/public-information-page";
import { publicMetadata, publicRoutes } from "@/config/public-site";

const route = publicRoutes.about;
const description = "ทำความรู้จักการประชุมเครือข่ายสำนักวิทยบริการและเทคโนโลยีสารสนเทศ 9 มทร. ครั้งที่ 11 โดยมหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา";

export const metadata = publicMetadata(route, description);

export default function AboutPage() {
  return (
    <PublicInformationPage route={route} description={description} related={[publicRoutes.universities, publicRoutes.schedule, publicRoutes.registration]}>
      <section>
        <h2 className="text-h2 font-semibold">แลกเปลี่ยนความรู้ด้านเทคโนโลยีสารสนเทศ</h2>
        <p className="mt-3 text-body text-text-muted">
          งาน ARIT NET 11 เปิดพื้นที่ให้บุคลากรจากเครือข่ายมหาวิทยาลัยเทคโนโลยีราชมงคลได้แบ่งปันประสบการณ์ด้านบริการสารสนเทศ การพัฒนาระบบ และการนำเทคโนโลยีไปใช้ในมหาวิทยาลัย
        </p>
      </section>
      <section>
        <h2 className="text-h2 font-semibold">ความร่วมมือในบริบทของล้านนา</h2>
        <p className="mt-3 text-body text-text-muted">
          มหาวิทยาลัยเทคโนโลยีราชมงคลล้านนาเป็นเจ้าภาพ การออกแบบงานเชื่อมแนวคิดด้านเทคโนโลยีและนวัตกรรมเข้ากับอัตลักษณ์ล้านนา
        </p>
      </section>
    </PublicInformationPage>
  );
}
