import Link from "next/link";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { SiteShell } from "@/components/site/SiteShell";
import { PictureSlot } from "@/components/PictureSlot";
import { Badge } from "@/components/ui/Badge";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getAboutContent, getEventSummary, getUniversities } from "@/content/site";

const route = publicRoutes.about;

export const metadata = publicMetadata(
  route,
  "แนวคิดของงาน ARIT NET 11 เครือข่ายมหาวิทยาลัยเทคโนโลยีราชมงคล 9 แห่ง และเจ้าภาพจัดงาน มหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา",
);

export default async function AboutPage() {
  const [event, about, universities] = await Promise.all([getEventSummary(), getAboutContent(), getUniversities()]);
  const { contact } = event;

  return (
    <SiteShell currentPath={route.path} event={event}>
      <PageHero crumb={route.label} title="เกี่ยวกับงาน" lead={event.title} />

      <section aria-labelledby="concept-title" className="bg-surface py-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-10 px-6">
          <div className="flex flex-wrap gap-x-16 gap-y-8">
            <div className="flex min-w-0 flex-[1_1_24rem] flex-col gap-4">
              <h2 id="concept-title" className="text-h2 font-semibold">
                {about.conceptTitle}
              </h2>
              <p className="text-body-lg text-text">{about.concept}</p>
              <p className="text-body text-text">{about.objectives}</p>
            </div>
            <PictureSlot label="ภาพบรรยากาศงาน" variant="photo" className="min-h-64 min-w-0 flex-[1_1_22rem]" />
          </div>
          <div className="flex flex-wrap gap-8">
            {about.pillars.map((pillar) => (
              <div key={pillar.title} className="flex min-w-0 flex-[1_1_14rem] flex-col gap-1 border-t-2 border-primary pt-4">
                <h3 className="text-h4 font-semibold">{pillar.title}</h3>
                <p className="text-body text-text">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="network-title" className="bg-bg py-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-10 px-6">
          <div className="flex max-w-[44rem] flex-col gap-2">
            <h2 id="network-title" className="text-h2 font-semibold">
              เครือข่าย 9 มหาวิทยาลัย
            </h2>
            <p className="text-body-lg text-text">เรียงตามตัวอักษร ลำดับทางการรอผู้จัดงานกำหนด</p>
            <Link href={publicRoutes.documents.path} className="inline-flex min-h-11 items-center self-start font-semibold text-text-link underline underline-offset-4">
              ดูหนังสือเชิญแยกตามมหาวิทยาลัย
            </Link>
          </div>
          <ul className="flex flex-wrap gap-3">
            {universities.map((university) => (
              <li
                key={university.code}
                className="flex min-w-0 flex-[1_1_18rem] items-center justify-between gap-3 rounded-lg border border-border bg-surface px-5 py-4"
              >
                <span className="text-body font-medium text-text-heading">{university.name}</span>
                {university.isHost ? (
                  <Badge tone="gold" className="h-6 shrink-0">
                    เจ้าภาพ
                  </Badge>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="host-title" className="bg-surface py-20">
        <div className="mx-auto max-w-[72rem] px-6">
          <div className="flex flex-wrap items-center gap-x-12 gap-y-6 rounded-lg border border-border bg-surface p-8">
            <div className="flex min-w-0 flex-[1_1_22rem] flex-col gap-2">
              <h2 id="host-title" className="text-h2 font-semibold">
                {about.host.title}
              </h2>
              <p className="text-body-lg text-text">{about.host.name}</p>
              <p className="text-body-sm text-text-muted">
                ติดต่อผู้จัดงาน: {contact.email ?? "[อีเมล]"} · {contact.phone ?? "[โทรศัพท์]"}
              </p>
            </div>
            <div className="w-48 shrink-0">
              <PictureSlot label="ตรา มทร.ล้านนา" ratio={3 / 2} />
            </div>
          </div>
        </div>
      </section>

      <CtaBand registrationWindow={event.registrationWindow} />
    </SiteShell>
  );
}
