import { BedDouble, Bus, Car, ExternalLink, Plane } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { SiteShell } from "@/components/site/SiteShell";
import { PictureSlot } from "@/components/PictureSlot";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getEventSummary, getVenue } from "@/content/site";

const route = publicRoutes.venue;

export const metadata = publicMetadata(route, "สถานที่จัดงาน ARIT NET 11 การเดินทางด้วยรถยนต์ รถสาธารณะ เครื่องบิน และที่พักแนะนำ");

export default async function VenuePage() {
  const [event, venue] = await Promise.all([getEventSummary(), getVenue()]);
  const details = [
    { label: "สถานที่", value: venue.name },
    { label: "ที่อยู่", value: venue.address },
    { label: "ห้องประชุม", value: venue.room },
  ];
  const travel: { icon: LucideIcon; title: string; body: string }[] = [
    { icon: Car, title: "รถยนต์", body: venue.travel.car },
    { icon: Bus, title: "รถสาธารณะ", body: venue.travel.publicTransport },
    { icon: Plane, title: "เครื่องบิน", body: venue.travel.plane },
  ];

  return (
    <SiteShell currentPath={route.path} event={event}>
      <PageHero
        crumb={route.label}
        title="สถานที่และการเดินทาง"
        lead={`เจ้าภาพคือ${event.host} สถานที่จัดงาน${event.venueName ? ` ${event.venueName}` : "รอประกาศ"}`}
      />

      <section aria-label="ข้อมูลสถานที่" className="bg-surface py-20">
        <div className="mx-auto flex max-w-[72rem] flex-wrap items-stretch gap-8 px-6">
          <div className="min-w-0 flex-[1_1_22rem] rounded-lg border border-border bg-surface px-6 pt-2 pb-6">
            <dl>
              {details.map(({ label, value }) => (
                <div key={label} className="flex flex-col border-b border-border py-4">
                  <dt className="text-label font-medium text-text-muted">{label}</dt>
                  <dd className="text-body-lg text-text-heading">{value}</dd>
                </div>
              ))}
            </dl>
            {venue.mapUrl ? (
              <a
                href={venue.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex min-h-11 items-center gap-2 text-body font-semibold text-text-link underline underline-offset-4 hover:text-primary-hover"
              >
                <ExternalLink size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>เปิดในแอปแผนที่</span>
                <span className="sr-only">(เปิดแท็บใหม่)</span>
              </a>
            ) : null}
          </div>
          <div className="flex min-h-88 min-w-0 flex-[999_1_26rem]">
            {venue.mapImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={venue.mapImageUrl} alt={`แผนที่ ${venue.name}`} className="w-full rounded-lg object-cover" />
            ) : (
              <PictureSlot label="แผนที่หรือภาพสถานที่" variant="photo" />
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="travel-title" className="bg-bg py-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-10 px-6">
          <h2 id="travel-title" className="max-w-[44rem] text-h2 font-semibold">
            การเดินทาง
          </h2>
          <div className="flex flex-wrap gap-6">
            {travel.map(({ icon: Icon, title, body }) => (
              <article key={title} className="flex min-w-0 flex-[1_1_16rem] flex-col gap-2 rounded-lg border border-border bg-surface p-6">
                <Icon size={28} strokeWidth={1.75} aria-hidden="true" className="text-primary" />
                <h3 className="text-h4 font-semibold">{title}</h3>
                <p className="text-body text-text">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="hotels-title" className="bg-surface py-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-10 px-6">
          <h2 id="hotels-title" className="max-w-[44rem] text-h2 font-semibold">
            ที่พัก
          </h2>
          <div className="flex flex-wrap gap-6">
            {venue.hotels.map((hotel) => (
              <article key={hotel.id} className="flex min-w-0 flex-[1_1_16rem] flex-col gap-2 rounded-lg border border-border bg-surface p-6">
                <BedDouble size={28} strokeWidth={1.75} aria-hidden="true" className="text-primary" />
                <h3 className="text-h4 font-semibold">{hotel.name}</h3>
                <p className="text-body text-text">{hotel.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand registrationWindow={event.registrationWindow} />
    </SiteShell>
  );
}
