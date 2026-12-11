import Link from "next/link";
import { LogoPlaceholder } from "@/components/LogoPlaceholder";
import { mainNavigation, publicRoutes } from "@/config/public-site";
import type { EventSummary } from "@/content/site";

const footerLink = "inline-flex min-h-11 items-center text-body text-text underline underline-offset-4 hover:text-text-heading";

export function SiteFooter({ event }: { event: EventSummary }) {
  const { organizer, contact } = event;

  return (
    <footer className="theme-dark pt-16 pb-8">
      <div className="mx-auto flex max-w-[72rem] flex-col gap-8 px-6">
        <div className="flex flex-wrap gap-x-16 gap-y-8">
          <div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-4">
            <LogoPlaceholder variant="on-dark" layout="lockup" width={184} className="h-auto w-[184px]" />
            <p className="text-body text-text">
              {organizer.unit}
              <br />
              {organizer.university}
            </p>
          </div>
          <nav aria-labelledby="footer-menu" className="flex min-w-0 flex-[1_1_12rem] flex-col gap-1">
            <h2 id="footer-menu" className="font-sans text-body font-semibold text-text-heading">
              เมนู
            </h2>
            <ul>
              {mainNavigation.map(({ path, label }) => (
                <li key={path}>
                  <Link href={path} className={footerLink}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div id="contact" className="flex min-w-0 flex-[1_1_14rem] flex-col gap-2">
            <h2 className="font-sans text-body font-semibold text-text-heading">ติดต่อผู้จัดงาน</h2>
            <p className="text-body text-text">
              {contact.email ? (
                <a href={`mailto:${contact.email}`} className="underline underline-offset-4">
                  {contact.email}
                </a>
              ) : (
                "[อีเมล]"
              )}
              <br />
              {contact.phone ? (
                <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-4">
                  {contact.phone}
                </a>
              ) : (
                "[โทรศัพท์]"
              )}
            </p>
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
