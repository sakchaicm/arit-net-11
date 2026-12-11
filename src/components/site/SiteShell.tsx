import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import type { EventSummary } from "@/content/site";

/** Shared chrome for every public page: skip link, header, main, dark footer. */
export function SiteShell({ currentPath, event, children }: { currentPath: string; event: EventSummary; children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <a className="skip-link" href="#main-content">
        ข้ามไปยังเนื้อหา
      </a>
      <SiteHeader currentPath={currentPath} />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <SiteFooter event={event} />
    </div>
  );
}
