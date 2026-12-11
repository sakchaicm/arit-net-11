import { logoAssets, type LogoLayout } from "@/config/brand";

export interface LogoPlaceholderProps {
  variant: "on-light" | "on-dark";
  /** Horizontal lockup (header) or stacked lockup (footer). */
  layout?: LogoLayout;
  height?: number;
  width?: number;
  className?: string;
}

/**
 * Renders the logo file from `logoAssets`; a labelled placeholder while `src` is null (DD-010).
 * Never draws or traces the logo.
 */
export function LogoPlaceholder({ variant, layout = "horizontal", height, width, className }: LogoPlaceholderProps) {
  const background = variant === "on-light" ? "light" : "dark";
  const asset =
    logoAssets.find((a) => a.background === background && a.layout === layout) ??
    logoAssets.find((a) => a.background === background) ??
    logoAssets[0];
  const boxHeight = height ?? (width ? Math.round(width / asset.ratio) : 40);
  const boxWidth = width ?? Math.round(boxHeight * asset.ratio);

  if (asset.src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={asset.src}
        alt={asset.alt}
        width={boxWidth}
        height={boxHeight}
        className={className ?? "h-auto max-w-full"}
      />
    );
  }
  return (
    <span
      role="img"
      aria-label={asset.alt}
      style={{ height: boxHeight, minWidth: boxHeight * 4 }}
      className={
        variant === "on-light"
          ? "inline-flex items-center justify-center rounded-md border border-dashed border-border-control px-3 text-caption text-text-muted"
          : "inline-flex items-center justify-center rounded-md border border-dashed border-navy-300 px-3 text-caption text-navy-200"
      }
    >
      <span aria-hidden="true">[โลโก้ ARIT NET 11]</span>
    </span>
  );
}
