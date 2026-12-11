import { useId } from "react";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface FieldFrameProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  id?: string;
}

const controlClasses = "w-full rounded-md border bg-surface px-3 text-body text-text";

function useFieldIds(id: string | undefined, hint?: string, error?: string) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");
  return { inputId, hintId, errorId, describedBy: describedBy || undefined };
}

function FieldFrame({
  label,
  hint,
  error,
  required,
  ids,
  children,
}: FieldFrameProps & { ids: ReturnType<typeof useFieldIds>; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={ids.inputId} className="text-label font-medium text-text-heading">
        {label} {required ? "(จำเป็น)" : "(ไม่บังคับ)"}
      </label>
      {children}
      {hint ? (
        <p id={ids.hintId} className="text-caption text-text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={ids.errorId} className="text-caption font-semibold text-danger-on-subtle">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id">, FieldFrameProps {}

export function Field({ label, hint, error, required, id, className, ...rest }: FieldProps) {
  const ids = useFieldIds(id, hint, error);
  return (
    <FieldFrame label={label} hint={hint} error={error} required={required} ids={ids}>
      <input
        id={ids.inputId}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={ids.describedBy}
        className={cn("min-h-11", controlClasses, error ? "border-danger" : "border-border-control", className)}
        {...rest}
      />
    </FieldFrame>
  );
}

export interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "id">, FieldFrameProps {
  options: readonly { value: string; label: string }[];
  /** First, empty option (e.g. "เลือกคำนำหน้า"). */
  placeholder?: string;
}

export function SelectField({ label, hint, error, required, id, className, options, placeholder, ...rest }: SelectFieldProps) {
  const ids = useFieldIds(id, hint, error);
  return (
    <FieldFrame label={label} hint={hint} error={error} required={required} ids={ids}>
      <select
        id={ids.inputId}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={ids.describedBy}
        className={cn("min-h-11", controlClasses, error ? "border-danger" : "border-border-control", className)}
        {...rest}
      >
        {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldFrame>
  );
}

export interface TextareaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">, FieldFrameProps {}

export function TextareaField({ label, hint, error, required, id, className, ...rest }: TextareaFieldProps) {
  const ids = useFieldIds(id, hint, error);
  return (
    <FieldFrame label={label} hint={hint} error={error} required={required} ids={ids}>
      <textarea
        id={ids.inputId}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={ids.describedBy}
        className={cn("min-h-24 py-2", controlClasses, error ? "border-danger" : "border-border-control", className)}
        {...rest}
      />
    </FieldFrame>
  );
}
