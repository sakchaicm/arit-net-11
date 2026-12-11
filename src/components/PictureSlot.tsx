import { cn } from "@/lib/cn";

export type PictureSlotVariant = "photo" | "contain" | "logo";

export interface PictureSlotProps {
  label: string;
  /** Aspect ratio as width / height, e.g. 16 / 9. Omit to size with `className`. */
  ratio?: number;
  /**
   * photo: tinted brand fill (photos, maps). contain: dashed outline (marks, emblems).
   * logo: white tile with a hairline border (sponsor logos).
   */
  variant?: PictureSlotVariant;
  className?: string;
}

const variants: Record<PictureSlotVariant, string> = {
  photo: "rounded-lg bg-navy-100 text-body-sm text-navy-600",
  contain: "rounded-md border border-dashed border-border-control bg-bg text-caption text-text-muted",
  logo: "rounded-md border border-border bg-surface text-caption text-text-muted",
};

/** Labelled placeholder for imagery that has not been supplied yet. */
export function PictureSlot({ label, ratio, variant = "contain", className }: PictureSlotProps) {
  return (
    <div
      role="img"
      aria-label={label}
      style={ratio ? { aspectRatio: ratio } : undefined}
      className={cn("flex w-full items-center justify-center p-4 text-center", variants[variant], className)}
    >
      <span aria-hidden="true">{label}</span>
    </div>
  );
}
