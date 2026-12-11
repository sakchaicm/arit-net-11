"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const menuId = "site-menu";

interface NavLink {
  readonly path: string;
  readonly label: string;
}

interface SiteNavProps {
  currentPath: string;
  links: readonly NavLink[];
  login: NavLink;
  registration: NavLink;
}

/** Main navigation with the mobile menu toggle (below `lg`). */
export function SiteNav({ currentPath, links, login, registration }: SiteNavProps) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  function close() {
    setOpen(false);
  }

  // While open: Escape anywhere (menu or toggle) closes and returns focus; a click outside closes.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    }
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || toggleRef.current?.contains(target)) return;
      setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <>
      <nav
        id={menuId}
        ref={menuRef}
        aria-label="เมนูหลัก"
        className={cn(
          open ? "flex" : "hidden",
          "absolute inset-x-0 top-full z-20 flex-col border-b border-border bg-surface px-6 py-3 shadow-2",
          "lg:static lg:z-auto lg:flex lg:flex-row lg:flex-wrap lg:items-center lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none",
        )}
      >
        {links.map(({ path, label }) => (
          <Link
            key={path}
            href={path}
            aria-current={path === currentPath ? "page" : undefined}
            onClick={() => close()}
            className="inline-flex min-h-11 items-center border-b-2 border-transparent px-3 text-body font-medium text-text hover:text-text-link aria-[current=page]:border-primary aria-[current=page]:text-text-link"
          >
            {label}
          </Link>
        ))}
        <Link
          href={login.path}
          aria-current={login.path === currentPath ? "page" : undefined}
          onClick={() => close()}
          className="inline-flex min-h-11 items-center px-3 text-body font-semibold text-text-link lg:hidden"
        >
          {login.label}
        </Link>
      </nav>

      <div className="flex items-center gap-2">
        <Link
          href={login.path}
          aria-current={login.path === currentPath ? "page" : undefined}
          className="hidden min-h-11 items-center px-3 text-label font-semibold text-text-link hover:text-primary-hover lg:inline-flex"
        >
          {login.label}
        </Link>
        <Button asChild>
          <Link href={registration.path} aria-current={registration.path === currentPath ? "page" : undefined}>
            {registration.label}
          </Link>
        </Button>
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
          className="grid size-11 place-items-center rounded-md border border-border-control text-text-heading lg:hidden"
        >
          <span className="sr-only">{open ? "ปิดเมนู" : "เปิดเมนู"}</span>
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>
    </>
  );
}
