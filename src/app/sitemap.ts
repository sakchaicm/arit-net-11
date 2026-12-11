import type { MetadataRoute } from "next";
import { publicRoutes, siteOrigin } from "@/config/public-site";

const excluded = new Set<string>([publicRoutes.login.path, publicRoutes.participants.path]);

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(publicRoutes)
    .filter(({ path }) => !excluded.has(path))
    .map(({ path }) => ({ url: new URL(path, siteOrigin).href }));
}
