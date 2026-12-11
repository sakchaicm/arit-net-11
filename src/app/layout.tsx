import type { Metadata, Viewport } from "next";
import "@/config/fonts";
import { brandColors } from "@/config/brand";
import { ogImage, siteName, siteOrigin } from "@/config/public-site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: siteName,
  applicationName: siteName,
  icons: {
    icon: [
      { url: "/brand/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/brand/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/brand/favicon.ico",
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/brand/site.webmanifest",
  openGraph: { siteName, locale: "th_TH", type: "website", images: [ogImage] },
  twitter: { card: "summary_large_image", images: [ogImage.url] },
};

export const viewport: Viewport = {
  themeColor: brandColors.navy,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      {/* ColorZilla can add cz-shortcut-listen to the body before local hydration. */}
      <body suppressHydrationWarning={process.env.NODE_ENV === "development"}>{children}</body>
    </html>
  );
}
