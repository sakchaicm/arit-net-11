import { ArrowRight, ChevronRight } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { publicRoutes, type PublicRoute } from "@/config/public-site";

type PublicInformationPageProps = {
  route: PublicRoute;
  description: string;
  status?: string;
  related: readonly PublicRoute[];
  children: React.ReactNode;
};

export function PublicInformationPage({ route, description, status, related, children }: PublicInformationPageProps) {
  return (
    <PublicShell route={route}>
      <header className="theme-dark">
        <div className="site-width py-10 sm:py-14 lg:py-16">
          <nav aria-label="เส้นทางหน้า" className="mb-6 flex items-center gap-2 text-label">
            <a href={publicRoutes.home.path} className="rounded-sm text-text-link underline underline-offset-4">หน้าแรก</a>
            <ChevronRight size={15} aria-hidden="true" />
            <span aria-current="page">{route.label}</span>
          </nav>
          <h1 className="text-display font-bold">{route.label}</h1>
          <p className="mt-4 max-w-prose text-body-lg text-text">{description}</p>
          {status && <p className="event-status mt-5 w-fit">{status}</p>}
        </div>
      </header>

      <div className="site-width grid gap-9 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
        <div className="space-y-8">{children}</div>
        <nav aria-label="ข้อมูลที่เกี่ยวข้อง" className="self-start rounded-lg border border-border bg-bg p-5">
          <p className="text-h6 font-semibold text-text-heading">ข้อมูลที่เกี่ยวข้อง</p>
          <ul className="mt-3 divide-y divide-border">
            {related.map(({ path, label }) => (
              <li key={path}>
                <a href={path} className="nav-link flex min-h-11 items-center justify-between gap-3 rounded-sm text-label text-text-link">
                  {label}
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </PublicShell>
  );
}
