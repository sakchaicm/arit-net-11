/**
 * ARIT NET 11 — font loading (PROPOSED pairing, see docs/design-system/TYPOGRAPHY.md).
 *
 * Usage in src/app/layout.tsx:
 *   import { fontVariables } from "@/config/fonts";
 *   <html lang="th" className={fontVariables}>
 *
 * Not yet compiled against a project: confirm available weights/subsets for
 * each family when wiring this into the Next.js app.
 */
import { Anuphan, Inter, Noto_Sans_Thai } from "next/font/google";

export const fontDisplay = Anuphan({
  subsets: ["thai", "latin"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--font-anuphan",
});

export const fontThai = Noto_Sans_Thai({
  subsets: ["thai"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-noto-thai",
});

export const fontLatin = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const fontVariables = [
  fontDisplay.variable,
  fontThai.variable,
  fontLatin.variable,
].join(" ");
