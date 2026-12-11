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
 * Logo assets. Paths are placeholders: no approved master files exist yet.
 * Do not redraw, trace, or recolour the logo. See BRAND-ASSET-REGISTER.md.
 */
export interface LogoAsset {
  readonly id: string;
  readonly background: "light" | "dark";
  /** Path under /public once an approved file is supplied; null until then. */
  readonly src: string | null;
  readonly status: ApprovalStatus | "reference-only";
  readonly alt: string;
}

export const logoAssets: readonly LogoAsset[] = [
  {
    id: "lockup-horizontal-on-light",
    background: "light",
    src: null,
    status: "reference-only",
    alt: "ARIT NET 11 — 9 Rajamangala University",
  },
  {
    id: "lockup-horizontal-on-dark",
    background: "dark",
    src: null,
    status: "reference-only",
    alt: "ARIT NET 11 — 9 Rajamangala University",
  },
] as const;
