import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { metadata, viewport } from "@/app/layout";
import { brandColors } from "@/config/brand";
import { publicMetadata, publicRoutes } from "@/config/public-site";

const publicDir = join(process.cwd(), "public");
const exists = (url: string) => existsSync(join(publicDir, url));

describe("brand icons and share image", () => {
  it("links the favicon, apple icon and manifest from public/brand", () => {
    const icons = metadata.icons as { icon: { url: string }[]; apple: { url: string }[]; shortcut: string };
    const urls = [...icons.icon.map((i) => i.url), ...icons.apple.map((i) => i.url), icons.shortcut, metadata.manifest as string];

    expect(urls).toEqual([
      "/brand/favicon.ico",
      "/brand/favicon.svg",
      "/brand/apple-touch-icon.png",
      "/brand/favicon.ico",
      "/brand/site.webmanifest",
    ]);
    for (const url of urls) expect(exists(url), url).toBe(true);
  });

  it("uses the brand navy as theme colour, matching the manifest", () => {
    const manifest = JSON.parse(readFileSync(join(publicDir, "brand/site.webmanifest"), "utf8"));
    expect(viewport.themeColor).toBe(brandColors.navy);
    expect(manifest.theme_color.toLowerCase()).toBe(brandColors.navy.toLowerCase());
    for (const icon of manifest.icons) expect(exists(icon.src), icon.src).toBe(true);
  });

  it("shares every page with the 1200×630 brand image", () => {
    const images = publicMetadata(publicRoutes.about, "x").openGraph?.images as { url: string; width: number; height: number }[];
    expect(images).toEqual([expect.objectContaining({ url: "/brand/og-image.png", width: 1200, height: 630 })]);
    expect(exists("/brand/og-image.png")).toBe(true);
  });
});
