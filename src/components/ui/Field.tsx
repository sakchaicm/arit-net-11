import { useId } from "react";
import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  id?: string;
}

export function Field({ label, hint, error, required, id, className, ...rest }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-label font-semibold text-text-heading">
        {label} {required ? "(จำเป็น)" : "(ไม่บังคับ)"}
      </label>
      {hint ? (
        <p id={hintId} className="text-caption text-text-muted">
          {hint}
        </p>
      ) : null}
      <input
        id={inputId}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy || undefined}
        className={cn(
          "min-h-11 rounded-md border bg-surface px-3 text-body text-text",
          error ? "border-danger" : "border-border-control",
          className,
        )}
        {...rest}
      />
      {error ? (
        <p id={errorId} className="text-caption font-semibold text-danger-on-subtle">
          {error}
        </p>
      ) : null}
    </div>
  );
}
