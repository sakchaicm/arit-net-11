import { Mail, MapPin, QrCode, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SiteShell } from "@/components/site/SiteShell";
import { PictureSlot } from "@/components/PictureSlot";
import { Alert } from "@/components/ui/Alert";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getEventSummary, getSponsorsByTier } from "@/content/site";

const route = publicRoutes.sponsors;

export const metadata = publicMetadata(route, "ผู้สนับสนุนและบูธภายในงาน ARIT NET 11 กิจกรรมเยี่ยมชมบูธด้วยบัตร QR และการติดต่อร่วมสนับสนุนงาน");

const boothSteps: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: QrCode, title: "แสดงบัตร QR", body: "ให้ผู้แทนบูธสแกนบัตร QR ของท่านเมื่อเยี่ยมชมบูธ" },
  { icon: MapPin, title: "เยี่ยมชมบูธที่กำหนด", body: "ดูรายการบูธและความคืบหน้าได้ในหน้าบัตรของท่าน" },
  { icon: Trophy, title: "ลุ้นรางวัล", body: "ผู้ที่เยี่ยมชมครบตามชุดบูธที่กำหนดมีสิทธิ์จับรางวัลอีกประเภท กติการอคณะกรรมการยืนยัน" },
];

/** Logo tiles shown while the sponsor list is not announced (design shows 12). */
const placeholderLogoCount = 12;

export default async function SponsorsPage() {
  const [event, tiers] = await Promise.all([getEventSummary(), getSponsorsByTier()]);
  const { contact } = event;
  const contactHref = contact.email ? `mailto:${contact.email}` : "#contact";

  return (
    <SiteShell currentPath={route.path} event={event}>
      <PageHero crumb={route.label} title="ผู้สนับสนุน" lead={`ผู้สนับสนุนและบูธภายในงาน ${event.shortName}`} />

      <section aria-label="รายชื่อผู้สนับสนุน" className="bg-surface py-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-10 px-6">
          {tiers.length === 0 ? (
            <>
              <Alert>รายชื่อและระดับของผู้สนับสนุนจะประกาศเมื่อผู้จัดงานยืนยัน</Alert>
              <ul className="flex flex-wrap gap-4">
                {Array.from({ length: placeholderLogoCount }, (_, index) => (
                  <li key={index} className="min-w-0 flex-[1_1_10rem]">
                    <PictureSlot label="โลโก้ผู้สนับสนุน" variant="logo" ratio={3 / 2} />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            tiers.map((tier) => (
              <div key={tier.tier} className="flex flex-col gap-4">
                <h2 className="text-h3 font-semibold">{tier.tier}</h2>
                <ul className="flex flex-wrap gap-4">
                  {tier.sponsors.map((sponsor) => (
                    <li key={sponsor.id} className="min-w-0 flex-[1_1_10rem]">
                      {sponsor.logoUrl ? (
                        <div className="flex aspect-[3/2] items-center justify-center rounded-md border border-border bg-surface p-4">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={sponsor.logoUrl} alt={sponsor.name} className="max-h-full max-w-full object-contain" />
                        </div>
                      ) : (
                        <PictureSlot label={sponsor.name} variant="logo" ratio={3 / 2} />
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </section>

      <section aria-labelledby="booth-title" className="bg-bg py-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-10 px-6">
          <div className="flex max-w-[44rem] flex-col gap-2">
            <h2 id="booth-title" className="text-h2 font-semibold">
              กิจกรรมเยี่ยมชมบูธ
            </h2>
            <p className="text-body-lg text-text">ผู้เข้าร่วมสะสมการเยี่ยมชมบูธด้วยบัตร QR ใบเดียวกับที่ใช้เช็กอิน</p>
          </div>
          <ol className="flex flex-wrap gap-6">
            {boothSteps.map(({ icon: Icon, title, body }, index) => (
              <li key={title} className="flex min-w-0 flex-[1_1_16rem] flex-col gap-2 rounded-lg border border-border bg-surface p-6">
                <div className="flex items-center gap-3">
                  <span className="nums-tabular grid size-8 place-items-center rounded-full bg-primary text-label font-semibold text-on-primary">
                    {index + 1}
                  </span>
                  <Icon size={24} strokeWidth={1.75} aria-hidden="true" className="text-primary" />
                </div>
                <h3 className="text-h4 font-semibold">{title}</h3>
                <p className="text-body text-text">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="sponsor-contact-title" className="bg-surface py-20">
        <div className="mx-auto max-w-[72rem] px-6">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-lg border border-border bg-surface p-8">
            <div className="flex min-w-0 flex-[1_1_22rem] flex-col gap-2">
              <h2 id="sponsor-contact-title" className="text-h2 font-semibold">
                สนใจร่วมสนับสนุนงาน
              </h2>
              <p className="text-body-lg text-text">
                ติดต่อผู้จัดงานที่ {contact.email ?? "[อีเมล]"} หรือ {contact.phone ?? "[โทรศัพท์]"}
              </p>
            </div>
            <a
              href={contactHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-primary bg-surface px-6 text-body font-semibold text-text-link transition-colors hover:bg-navy-50"
            >
              <Mail size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>ติดต่อผู้จัดงาน</span>
            </a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
