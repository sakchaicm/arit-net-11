import { PageHero } from "@/components/site/PageHero";
import { SiteShell } from "@/components/site/SiteShell";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getEventSummary, getPrivacyNotice } from "@/content/site";

const route = publicRoutes.privacy;

export const metadata = publicMetadata(route, "ประกาศความเป็นส่วนตัวสำหรับผู้เข้าร่วมงาน ARIT NET 11 ข้อมูลที่เก็บ วัตถุประสงค์ และสิทธิของเจ้าของข้อมูล");

export default async function PrivacyPage() {
  const [event, notice] = await Promise.all([getEventSummary(), getPrivacyNotice()]);

  return (
    <SiteShell currentPath={route.path} event={event}>
      <PageHero crumb={route.label} title={route.label} lead={notice.title} />

      <section aria-label="ประกาศความเป็นส่วนตัว" className="bg-surface py-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-8 px-6">
          <p className="nums-tabular text-body-sm text-text-muted">ฉบับ {notice.version}</p>
          <div className="flex max-w-[44rem] flex-col gap-8">
            {notice.sections.map((section) => (
              <section key={section.heading} className="flex flex-col gap-2">
                <h2 className="text-h4 font-semibold">{section.heading}</h2>
                <p className="text-body text-text">{section.body}</p>
              </section>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
