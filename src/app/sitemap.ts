import type { MetadataRoute } from "next";
import { publicRoutes, siteOrigin } from "@/config/public-site";

/** /login is noindex, so it is left out of the sitemap. */
const excluded = new Set<string>([publicRoutes.login.path]);

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(publicRoutes)
    .filter(({ path }) => !excluded.has(path))
    .map(({ path }) => ({ url: new URL(path, siteOrigin).href }));
}
