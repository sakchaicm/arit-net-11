"use client";

import { Menu, X } from "lucide-react";

export function MobileNavigation({ children }: { children: React.ReactNode }) {
  return (
    <details
      className="group md:hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.preventDefault();
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary className="grid size-11 cursor-pointer list-none place-items-center rounded-md border border-border-control text-text-heading [&::-webkit-details-marker]:hidden">
        <span className="sr-only">เมนูเว็บไซต์</span>
        <Menu size={21} className="group-open:hidden" aria-hidden="true" />
        <X size={21} className="hidden group-open:block" aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}
