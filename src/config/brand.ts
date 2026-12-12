/**
 * ARIT NET 11 — brand configuration (typed mirror of src/styles/tokens.css).
 *
 * Status: PROPOSED v0.1. Not approved by the ARIT NET 11 organizing committee.
 * Use these values only where CSS variables are unavailable (charts, canvas,
 * QR rendering, emails). In components, prefer Tailwind utilities.
 */

export type ApprovalStatus = "proposed" | "in-review" | "approved";

export const BRAND_STATUS: ApprovalStatus = "proposed";
export const BRAND_TOKENS_VERSION = "0.1.0";

export const brandColors = {
  navy: "#14234D",
  blue: "#23428F",
  cyan: "#0CB6CD",
  gold: "#F6A313",
  copper: "#914716",
  charcoal: "#353940",
} as const;

export const neutralColors = {
  background: "#F7F8FA",
  surface: "#FFFFFF",
  border: "#E5E7EB",
  borderControl: "#7C8594",
  mutedText: "#6B7280",
  bodyText: "#353940",
} as const;

export const semanticColors = {
  success: { solid: "#15803D", subtle: "#F0FDF4", onSubtle: "#166534" },
  warning: { solid: "#B45309", subtle: "#FFFBEB", onSubtle: "#92400E" },
  danger: { solid: "#B91C1C", subtle: "#FEF2F2", onSubtle: "#991B1B" },
  info: { solid: "#23428F", subtle: "#E1E7F5", onSubtle: "#23428F" },
} as const;

/** Categorical chart colours, in assignment order. Max 6 series. */
export const chartColors = [
  "#23428F",
  "#0A9AAE",
  "#DB8A06",
  "#914716",
  "#647DC0",
  "#6B7280",
] as const;

/** Sequential ramp for single-measure charts (light → dark). */
export const chartSequential = [
  "#E1E7F5",
  "#96A8D8",
  "#3F5BA8",
  "#23428F",
  "#14234D",
] as const;

export type BrandColor = keyof typeof brandColors;
export type SemanticTone = keyof typeof semanticColors;

/**
 * Logo assets. Files in /public/brand are PROPOSED vectors (see public/brand/README.md).
 * Do not redraw, trace, or recolour the logo. See BRAND-ASSET-REGISTER.md.
 */
export interface LogoAsset {
  readonly id: string;
  readonly background: "light" | "dark";
  /** Path under /public; null renders a labelled placeholder. */
  readonly src: string | null;
  /** Intrinsic width / height of the artwork. */
  readonly ratio: number;
  readonly status: ApprovalStatus | "reference-only";
  readonly alt: string;
}

const logoAlt = "ARIT NET 11 — 9 Rajamangala University";
/** viewBox of logo-primary-*.svg (1684 × 634, about 2.66:1). */
export const logoPrimaryRatio = 1684 / 634;

/** The horizontal primary logo (2026-12-12) replaces the earlier horizontal and stacked lockups. */
export const logoAssets: readonly LogoAsset[] = [
  {
    id: "primary-on-light",
    background: "light",
    src: "/brand/logo-primary-on-light.svg",
    ratio: logoPrimaryRatio,
    status: "proposed",
    alt: logoAlt,
  },
  {
    id: "primary-on-dark",
    background: "dark",
    src: "/brand/logo-primary-on-dark.svg",
    ratio: logoPrimaryRatio,
    status: "proposed",
    alt: logoAlt,
  },
] as const;
