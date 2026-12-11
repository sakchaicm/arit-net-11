import { cloneElement, isValidElement } from "react";
import type { ButtonHTMLAttributes, ReactElement } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "accent" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "xl";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-pressed",
  accent: "bg-accent text-on-accent hover:bg-accent-hover",
  secondary:
    "border border-border-control bg-surface text-text-link hover:bg-surface-sunken",
  ghost: "bg-transparent text-text-link hover:bg-surface-sunken",
  danger: "bg-danger text-neutral-0 hover:bg-danger-hover active:bg-danger-pressed",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-label",
  md: "min-h-11 px-4 text-label",
  lg: "min-h-12 px-5 text-body",
  xl: "min-h-14 px-6 text-body-lg",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Render the single child element (e.g. a Next Link) with button styling. */
  asChild?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  asChild = false,
  className,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ className?: string }>;
    return cloneElement(child, {
      ...rest,
      className: cn(classes, child.props.className),
    } as Record<string, unknown>);
  }
  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
