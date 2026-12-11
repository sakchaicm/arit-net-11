import { cn } from "@/lib/cn";

export interface StepperProps {
  steps: string[];
  /** Zero-based index of the current step. */
  current: number;
}

export function Stepper({ steps, current }: StepperProps) {
  return (
    <ol aria-label="ขั้นตอน" className="flex flex-wrap gap-x-8 gap-y-3">
      {steps.map((step, i) => {
        const state = i < current ? "complete" : i === current ? "current" : "upcoming";
        return (
          <li
            key={step}
            aria-current={state === "current" ? "step" : undefined}
            className="flex items-center gap-3 text-label"
          >
            <span
              aria-hidden="true"
              className={cn(
                "nums-tabular grid size-7 place-items-center rounded-full border text-label",
                state === "complete" && "border-primary bg-primary text-on-primary",
                state === "current" && "border-primary bg-primary text-on-primary",
                state === "upcoming" && "border-border-control text-text-muted",
              )}
            >
              {state === "complete" ? "✓" : i + 1}
            </span>
            <span
              className={cn(
                state === "upcoming" ? "text-text-muted" : "font-semibold text-text-heading",
              )}
            >
              {step}
              {state === "complete" ? <span className="sr-only"> (เสร็จแล้ว)</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
