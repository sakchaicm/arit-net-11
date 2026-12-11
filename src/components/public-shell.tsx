import { connection } from "next/server";
import { SiteNavigation } from "@/components/site-navigation";
import { publicRoutes, siteName, type PublicRoute } from "@/config/public-site";

const footerLinks = [publicRoutes.home, publicRoutes.universities, publicRoutes.contact];

export async function PublicShell({ route, children }: { route: PublicRoute; children: React.ReactNode }) {
  await connection();

  return (
    <div className="flex min-h-svh flex-col">
      <a className="skip-link" href="#main-content">ข้ามไปยังเนื้อหา</a>
      <header className="sticky top-0 z-20 border-b border-border bg-surface">
        <div className="site-width flex min-h-(--site-header-height) items-center justify-between gap-4 lg:gap-6">
          <a href={publicRoutes.home.path} className="flex min-w-0 items-center gap-3 rounded-sm" aria-label={`${siteName} หน้าแรก`}>
            <span className="brand-number" aria-hidden="true">11</span>
            <span className="flex flex-col gap-0.5 leading-snug">
              <span className="font-numeric text-[0.94rem] font-bold text-text-heading" lang="en">{siteName}</span>
              <span className="text-[0.6875rem] text-text-muted">เครือข่าย 9 มทร.</span>
            </span>
          </a>
          <SiteNavigation currentPath={route.path} />
        </div>
      </header>

      <main id="main-content" className="flex-1" tabIndex={-1}>{children}</main>

      <footer className="theme-dark">
        <div className="site-width flex flex-col gap-4 py-7 text-body-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-numeric font-bold text-text-heading" lang="en">{siteName}</p>
            <p className="mt-1 text-caption text-text">มหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา</p>
          </div>
          <nav aria-label="ลิงก์ท้ายหน้า" className="flex flex-wrap gap-x-6 gap-y-2">
            {footerLinks.map(({ path, label }) => (
              <a key={path} href={path} aria-current={path === route.path ? "page" : undefined} className="rounded-sm text-label text-text-link underline decoration-border-control underline-offset-4 hover:decoration-current">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
