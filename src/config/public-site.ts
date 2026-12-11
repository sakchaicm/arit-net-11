import type { Metadata } from "next";

export const siteName = "ARIT NET 11";
export const eventTitle = "การประชุมเครือข่ายสำนักวิทยบริการและเทคโนโลยีสารสนเทศ 9 มทร. ครั้งที่ 11";
const vercelProductionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteOrigin = new URL(
  process.env.SITE_URL || (vercelProductionHost ? `https://${vercelProductionHost}` : "https://aritnet11.rmutl.ac.th"),
).origin;
export const lanternImage = "/images/lanna-lantern.webp";
export const ogImage = { url: "/brand/og-image.png", width: 1200, height: 630, alt: "ARIT NET 11 — 9 Rajamangala University" } as const;

export const publicRoutes = {
  home: { path: "/", label: "หน้าแรก" },
  about: { path: "/about", label: "เกี่ยวกับงาน" },
  schedule: { path: "/schedule", label: "กำหนดการ" },
  speakers: { path: "/speakers", label: "วิทยากร" },
  venue: { path: "/venue", label: "สถานที่" },
  sponsors: { path: "/sponsors", label: "ผู้สนับสนุน" },
  contact: { path: "/contact", label: "ติดต่อ" },
  documents: { path: "/documents", label: "หนังสือเชิญ" },
  participants: { path: "/participants", label: "รายชื่อและสถานะผู้เข้าร่วม" },
  privacy: { path: "/privacy", label: "นโยบายความเป็นส่วนตัว" },
  registration: { path: "/registration", label: "ลงทะเบียน" },
  login: { path: "/login", label: "เข้าสู่ระบบ" },
} as const;

/** Main navigation (header `เมนูหลัก` and footer `เมนู`), in design order. */
export const mainNavigation = [
  publicRoutes.about,
  publicRoutes.schedule,
  publicRoutes.speakers,
  publicRoutes.venue,
  publicRoutes.sponsors,
  publicRoutes.contact,
] as const;

export type PublicRoute = (typeof publicRoutes)[keyof typeof publicRoutes];

export function publicMetadata(route: PublicRoute, description: string): Metadata {
  const title = route.path === "/"
    ? eventTitle
    : `${route.label} | ${siteName}`;

  return {
    title,
    description,
    alternates: { canonical: route.path },
    openGraph: {
      title,
      description,
      url: route.path,
      type: "website",
      siteName,
      locale: "th_TH",
      images: [ogImage],
    },
    twitter: { card: "summary_large_image" },
  };
}
