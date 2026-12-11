import { PublicInformationPage } from "@/components/public-information-page";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { universities, universityPrefix } from "@/config/universities";

const route = publicRoutes.universities;
const description = "รายชื่อมหาวิทยาลัยเทคโนโลยีราชมงคลทั้ง 9 แห่งในเครือข่าย ARIT NET 11 โดย มทร.ล้านนาเป็นเจ้าภาพ";

export const metadata = publicMetadata(route, description);

export default function UniversitiesPage() {
  return (
    <PublicInformationPage route={route} description={description} related={[publicRoutes.about, publicRoutes.registration]}>
      <section aria-labelledby="universities-title">
        <h2 id="universities-title" className="text-h2 font-semibold">มหาวิทยาลัยในเครือข่าย</h2>
        <ul className="mt-4 grid gap-x-6 sm:grid-cols-2">
          {universities.map(({ code, name }) => (
            <li key={code} className="border-b border-border py-3 text-body text-text-heading">
              {universityPrefix}<wbr />{name}
              {code === "RMUTL" && <span className="block text-caption text-text-muted">เจ้าภาพ ARIT NET 11</span>}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-body-sm text-text-muted">
          <a href="https://e-cms.rmutl.ac.th/assets/upload/files/2020/02/20200221153820_41177.pdf" className="rounded-sm text-text-link underline underline-offset-4">ที่มารายชื่อมหาวิทยาลัย (PDF)</a>
        </p>
      </section>
    </PublicInformationPage>
  );
}
