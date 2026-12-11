import { logoAssets } from "@/config/brand";

export interface LogoPlaceholderProps {
  variant: "on-light" | "on-dark";
  height: number;
}

/**
 * Labelled placeholder until an approved logo file exists (DD-010).
 * Never draws or traces the logo; renders the asset when `src` is supplied.
 */
export function LogoPlaceholder({ variant, height }: LogoPlaceholderProps) {
  const background = variant === "on-light" ? "light" : "dark";
  const asset = logoAssets.find((a) => a.background === background) ?? logoAssets[0];

  if (asset.src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={asset.src} alt={asset.alt} style={{ height }} />;
  }
  return (
    <span
      role="img"
      aria-label={asset.alt}
      style={{ height, minWidth: height * 4 }}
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
