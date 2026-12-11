import type { MetadataRoute } from "next";
import { publicRoutes, siteOrigin } from "@/config/public-site";

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(publicRoutes).map(({ path }) => ({ url: new URL(path, siteOrigin).href }));
}
