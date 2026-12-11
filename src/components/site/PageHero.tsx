import Link from "next/link";
import type { ReactNode } from "react";
import { publicRoutes } from "@/config/public-site";

export interface PageHeroProps {
  /** Breadcrumb label for the current page. */
  crumb: string;
  title: string;
  lead?: ReactNode;
}

/** Light inner-page hero (navy-50) with the `หน้าแรก / …` breadcrumb and the hanging-motif decoration. */
export function PageHero({ crumb, title, lead }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-navy-100 bg-navy-50 py-14">
      {/* Decorative motif (PROPOSED asset, see public/brand/README.md). Left side shows only when it clears the text column. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-64 bg-contain bg-left-top bg-no-repeat min-[1440px]:block"
        style={{ backgroundImage: "url(/brand/page-banner-left.webp)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-72 bg-contain bg-right-top bg-no-repeat md:block"
        style={{ backgroundImage: "url(/brand/page-banner-right.webp)" }}
      />
      <div className="relative mx-auto flex max-w-[72rem] flex-col gap-3 px-6">
        <nav aria-label="เส้นทาง" className="flex flex-wrap items-center gap-2 text-body-sm text-text-muted">
          <Link href={publicRoutes.home.path} className="inline-flex min-h-11 items-center text-text-link underline underline-offset-4 hover:text-primary-hover">
            {publicRoutes.home.label}
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{crumb}</span>
        </nav>
        <h1 className="text-h1 font-bold">{title}</h1>
        {lead ? <p className="max-w-[44rem] text-body-lg text-text">{lead}</p> : null}
      </div>
    </section>
  );
}
