import Link from "next/link";
import { LogoPlaceholder } from "@/components/LogoPlaceholder";
import { mainNavigation, publicRoutes } from "@/config/public-site";
import type { EventSummary } from "@/content/site";

const footerLink = "inline-flex min-h-11 items-center rounded-sm text-body text-text no-underline hover:text-text-heading md:pointer-fine:min-h-8";
const footerNavigation = [
  ...mainNavigation.filter(({ path }) => path !== publicRoutes.contact.path),
  publicRoutes.documents,
  publicRoutes.participants,
];

export function SiteFooter({ event }: { event: EventSummary }) {
  const { organizer, contact } = event;

  return (
    <footer className="theme-dark pt-16 pb-8">
      <div className="mx-auto flex max-w-[72rem] flex-col gap-8 px-6">
        <div className="flex flex-wrap gap-x-16 gap-y-5">
          <div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-4">
            <LogoPlaceholder variant="on-dark" layout="lockup" width={184} className="h-auto w-[184px]" />
            <p className="text-body text-text">
              {organizer.unit}
              <br />
              {organizer.university}
            </p>
          </div>
          <nav aria-labelledby="footer-menu" className="flex min-w-0 flex-[1_1_12rem] flex-col">
            <h2 id="footer-menu" className="font-sans text-body font-semibold text-text-heading">
              เมนู
            </h2>
            <ul>
              {footerNavigation.map(({ path, label }) => (
                <li key={path} className="flex">
                  <Link href={path} className={footerLink}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div id="contact" className="flex min-w-0 flex-[1_1_14rem] flex-col items-start">
            <h2 className="font-sans text-body font-semibold text-text-heading">ติดต่อผู้จัดงาน</h2>
            {contact.email || contact.phone ? (
              <div className="flex flex-col items-start">
                {contact.email ? (
                  <a href={`mailto:${contact.email}`} className={footerLink}>
                    {contact.email}
                  </a>
                ) : null}
                {contact.phone ? (
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className={footerLink}>
                    {contact.phone}
                  </a>
                ) : null}
              </div>
            ) : null}
            <Link href={publicRoutes.contact.path} className={footerLink}>
              ช่องทางติดต่อผู้จัดงาน
            </Link>
            <Link href={publicRoutes.privacy.path} className={footerLink}>
              {publicRoutes.privacy.label}
            </Link>
          </div>
        </div>
        <p className="border-t border-border pt-6 text-body-sm text-text-muted">
          {event.shortName} · {organizer.university}
        </p>
      </div>
    </footer>
  );
}
