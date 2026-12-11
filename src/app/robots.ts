import type { MetadataRoute } from "next";
import { siteOrigin } from "@/config/public-site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", siteOrigin).href,
  };
}
