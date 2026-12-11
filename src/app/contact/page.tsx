import { PublicInformationPage } from "@/components/public-information-page";
import { publicMetadata, publicRoutes } from "@/config/public-site";

const route = publicRoutes.contact;
const description = "ติดตามช่องทางติดต่อ ARIT NET 11 และช่องทางติดต่อทั่วไปของสำนักวิทยบริการและเทคโนโลยีสารสนเทศ มทร.ล้านนา";

export const metadata = publicMetadata(route, description);

export default function ContactPage() {
  return (
    <PublicInformationPage route={route} description={description} related={[publicRoutes.about, publicRoutes.venue, publicRoutes.registration]}>
      <section>
        <h2 className="text-h2 font-semibold">ช่องทางติดต่อเฉพาะงาน</h2>
        <p className="mt-3 text-body text-text-muted">ผู้จัดงานจะประกาศช่องทางติดต่อสำหรับการลงทะเบียนและการประสานงานของ ARIT NET 11 ที่หน้านี้</p>
      </section>
      <section>
        <h2 className="text-h2 font-semibold">ติดต่อสำนักวิทยบริการฯ</h2>
        <a href="https://arit.rmutl.ac.th/contact" className="mt-3 inline-flex min-h-11 items-center rounded-sm text-body text-text-link underline underline-offset-4">
          ช่องทางติดต่อทั่วไปของสำนักวิทยบริการฯ มทร.ล้านนา
        </a>
      </section>
    </PublicInformationPage>
  );
}
