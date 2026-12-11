export interface PictureSlotProps {
  label: string;
  /** Aspect ratio as width / height, e.g. 16 / 9. */
  ratio: number;
}

/** Labelled placeholder for imagery that has not been supplied yet. */
export function PictureSlot({ label, ratio }: PictureSlotProps) {
  return (
    <div
      role="img"
      aria-label={label}
      style={{ aspectRatio: ratio }}
      className="flex w-full items-center justify-center rounded-lg border border-dashed border-border-control bg-surface-sunken p-4 text-center text-body-sm text-text-muted"
    >
      <span aria-hidden="true">{label}</span>
    </div>
  );
}
