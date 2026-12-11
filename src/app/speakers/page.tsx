import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { SiteShell } from "@/components/site/SiteShell";
import { PictureSlot } from "@/components/PictureSlot";
import { Alert } from "@/components/ui/Alert";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getEventSummary, getSpeakers } from "@/content/site";

const route = publicRoutes.speakers;
const lead = "รายชื่อวิทยากรจะประกาศเมื่อผู้จัดงานยืนยัน";

export const metadata = publicMetadata(route, "รายชื่อวิทยากร ตำแหน่ง สังกัด และหัวข้อบรรยายในงาน ARIT NET 11");

export default async function SpeakersPage() {
  const [event, speakers] = await Promise.all([getEventSummary(), getSpeakers()]);

  return (
    <SiteShell currentPath={route.path} event={event}>
      <PageHero crumb={route.label} title="วิทยากร" lead={lead} />

      <section aria-label="รายชื่อวิทยากร" className="bg-surface py-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-10 px-6">
          {speakers.length === 0 ? (
            <Alert>{lead}</Alert>
          ) : (
            <ul className="flex flex-wrap gap-6">
              {speakers.map((speaker) => (
                <li key={speaker.id} className="flex min-w-0 flex-[1_1_14rem] flex-col gap-3 rounded-lg border border-border bg-surface p-4">
                  {speaker.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={speaker.photoUrl} alt="" className="aspect-square w-full rounded-md object-cover" />
                  ) : (
                    <PictureSlot label="ภาพวิทยากร" variant="photo" ratio={1} />
                  )}
                  <div className="flex flex-col">
                    <h2 className="text-h4 font-semibold">{speaker.name}</h2>
                    <span className="text-body-sm text-text-muted">{speaker.role}</span>
                    <span className="mt-1 text-body-sm text-text">{speaker.topic}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <CtaBand registrationWindow={event.registrationWindow} />
    </SiteShell>
  );
}
