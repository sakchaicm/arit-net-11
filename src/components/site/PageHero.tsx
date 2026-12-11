import Link from "next/link";
import type { ReactNode } from "react";
import { publicRoutes } from "@/config/public-site";

export interface PageHeroProps {
  /** Breadcrumb label for the current page. */
  crumb: string;
  title: string;
  lead?: ReactNode;
}

/** Light inner-page hero (navy-50) with the `หน้าแรก / …` breadcrumb. */
export function PageHero({ crumb, title, lead }: PageHeroProps) {
  return (
    <section className="border-b border-navy-100 bg-navy-50 py-14">
      <div className="mx-auto flex max-w-[72rem] flex-col gap-3 px-6">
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
