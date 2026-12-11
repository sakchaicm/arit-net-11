import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SiteShell } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/Button";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getEventSummary, organizerOffice } from "@/content/site";

const route = publicRoutes.contact;
const linkClass = "inline-flex min-h-11 items-center text-text-link underline underline-offset-4 hover:text-primary-hover";

export const dynamic = "force-dynamic";
export const metadata = publicMetadata(route, "ช่องทางติดต่อผู้จัดงาน ARIT NET 11 และสำนักวิทยบริการและเทคโนโลยีสารสนเทศ มทร.ล้านนา");

export default async function ContactPage() {
  const event = await getEventSummary();
  const { organizer, contact } = event;

  return (
    <SiteShell currentPath={route.path} event={event}>
      <PageHero crumb={route.label} title="ติดต่อผู้จัดงาน" lead={organizer.university} />

      <section aria-label="ช่องทางติดต่อ" className="bg-bg py-16 sm:py-20">
        <div className="mx-auto grid max-w-[72rem] gap-6 px-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <article className="flex min-w-0 flex-col gap-5 rounded-lg border border-border bg-surface p-6 sm:p-8">
            <div>
              <h2 className="text-h3 font-semibold">{organizer.unit}</h2>
              <p className="mt-2 text-body text-text-muted">ช่องทางติดต่อทั่วไปของสำนักวิทยบริการฯ</p>
            </div>
            <dl className="divide-y divide-border">
              <div className="flex gap-4 py-4">
                <MapPin size={20} aria-hidden="true" className="mt-1 shrink-0 text-primary" />
                <div>
                  <dt className="text-label font-semibold">ที่อยู่สำนักงาน</dt>
                  <dd className="mt-1 text-body text-text">{organizerOffice.address}</dd>
                </div>
              </div>
              <div className="flex gap-4 py-4">
                <Mail size={20} aria-hidden="true" className="mt-1 shrink-0 text-primary" />
                <div className="min-w-0">
                  <dt className="text-label font-semibold">อีเมล</dt>
                  <dd><a href={`mailto:${organizerOffice.email}`} className={linkClass}>{organizerOffice.email}</a></dd>
                </div>
              </div>
              <div className="flex gap-4 py-4">
                <Phone size={20} aria-hidden="true" className="mt-1 shrink-0 text-primary" />
                <div>
                  <dt className="text-label font-semibold">โทรศัพท์</dt>
                  <dd className="text-body text-text">
                    <a href="tel:+6653921444" className={linkClass}>{organizerOffice.phone}</a> ต่อ {organizerOffice.extensions}
                  </dd>
                </div>
              </div>
            </dl>
            <a href={organizerOffice.sourceUrl} className={`${linkClass} gap-2 self-start`}>
              เว็บไซต์สำนักวิทยบริการฯ และแผนที่สำนักงาน
              <ArrowUpRight size={16} aria-hidden="true" className="shrink-0" />
            </a>
          </article>

          <aside aria-labelledby="event-contact-title" className="self-start rounded-lg border border-border bg-surface p-6 sm:p-8">
            <h2 id="event-contact-title" className="text-h4 font-semibold">ติดต่อเรื่อง ARIT NET 11</h2>
            {contact.email || contact.phone ? (
              <div className="mt-2 flex flex-col items-start">
                {contact.email ? <a href={`mailto:${contact.email}`} className={linkClass}>{contact.email}</a> : null}
                {contact.phone ? <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className={linkClass}>{contact.phone}</a> : null}
              </div>
            ) : (
              <p className="mt-2 text-body text-text">รอประกาศช่องทางติดต่อเฉพาะงาน ระหว่างนี้ติดต่อผ่านสำนักงานได้</p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="secondary"><Link href={publicRoutes.venue.path}>สถานที่จัดงานและที่พัก</Link></Button>
              <Button asChild variant="ghost"><Link href={publicRoutes.documents.path}>หนังสือเชิญ</Link></Button>
            </div>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
