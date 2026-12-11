import { MobileNavigation } from "@/components/mobile-navigation";
import { publicRoutes, type PublicRoute } from "@/config/public-site";

const mainLinks = [
  publicRoutes.about,
  publicRoutes.schedule,
  publicRoutes.speakers,
  publicRoutes.venue,
  publicRoutes.sponsors,
];

const mobileLinks = [...mainLinks, publicRoutes.universities, publicRoutes.contact];

export function SiteNavigation({ currentPath }: { currentPath: PublicRoute["path"] }) {
  const registration = publicRoutes.registration.path;

  return (
    <>
      <nav aria-label="เมนูหลัก" className="hidden items-center gap-4 md:flex lg:gap-8">
        {mainLinks.map(({ path, label }) => (
          <a key={path} href={path} aria-current={path === currentPath ? "page" : undefined} className="nav-link rounded-sm text-label font-medium">
            {label}
          </a>
        ))}
      </nav>
      <a href={registration} aria-current={registration === currentPath ? "page" : undefined} className="button button-primary hidden md:inline-flex">
        ลงทะเบียน
      </a>

      <MobileNavigation>
        <nav aria-label="เมนูหลัก" className="absolute inset-x-0 top-full max-h-[calc(100dvh_-_var(--site-header-height))] overflow-y-auto border-b border-border bg-surface p-5 shadow-2">
          {mobileLinks.map(({ path, label }) => (
            <a key={path} href={path} aria-current={path === currentPath ? "page" : undefined} className="nav-link block px-2 py-3">
              {label}
            </a>
          ))}
          <a href={registration} aria-current={registration === currentPath ? "page" : undefined} className="button button-primary mt-3 inline-flex w-full">
            ลงทะเบียน
          </a>
        </nav>
      </MobileNavigation>
    </>
  );
}
