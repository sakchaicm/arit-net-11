import Link from "next/link";
import { LogoPlaceholder } from "@/components/LogoPlaceholder";
import { SiteNav } from "@/components/site/SiteNav";
import { mainNavigation, publicRoutes } from "@/config/public-site";

export function SiteHeader({ currentPath }: { currentPath: string }) {
  return (
    <header className="relative z-20 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-[72rem] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-3">
        <Link href={publicRoutes.home.path} className="inline-flex items-center">
          <LogoPlaceholder variant="on-light" height={48} className="h-10 w-auto sm:h-12" />
        </Link>
        <SiteNav
          currentPath={currentPath}
          links={mainNavigation}
          login={publicRoutes.login}
          registration={publicRoutes.registration}
        />
      </div>
    </header>
  );
}
