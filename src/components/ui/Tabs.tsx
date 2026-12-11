"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

export interface TabItem {
  id: string;
  label: string;
}

export interface TabsProps {
  label: string;
  items: readonly TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** underline: gold underline on a rule. pill: filled navy chip (schedule day picker). */
  variant?: "underline" | "pill";
  /** Returns the id of the tabpanel each tab controls. */
  panelId?: (id: string) => string;
}

export function Tabs({ label, items, value, defaultValue, onChange, variant = "underline", panelId }: TabsProps) {
  const [inner, setInner] = useState(defaultValue ?? items[0]?.id);
  const selected = value ?? inner;
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function select(id: string) {
    setInner(id);
    onChange?.(id);
    refs.current[id]?.focus();
  }

  function onKeyDown(e: KeyboardEvent, index: number) {
    const last = items.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (e.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next === null) return;
    e.preventDefault();
    select(items[next].id);
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className={variant === "pill" ? "flex flex-wrap gap-2" : "flex gap-1 overflow-x-auto border-b border-border"}
    >
      {items.map((item, i) => {
        const active = item.id === selected;
        return (
          <button
            key={item.id}
            ref={(el) => {
              refs.current[item.id] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={active}
            aria-controls={panelId?.(item.id)}
            tabIndex={active ? 0 : -1}
            onClick={() => select(item.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              variant === "pill"
                ? cn(
                    "min-h-11 whitespace-nowrap rounded-md border px-5 text-label font-semibold",
                    active
                      ? "border-primary bg-primary text-on-primary"
                      : "border-border-control bg-surface text-text-link hover:bg-surface-sunken",
                  )
                : cn(
                    "-mb-px min-h-11 whitespace-nowrap border-b-2 px-4 text-label font-semibold",
                    active
                      ? "border-gold-400 text-text-heading"
                      : "border-transparent text-text-muted hover:text-text-heading",
                  ),
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
