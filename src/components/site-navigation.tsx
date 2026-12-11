"use client";

import { Menu, X } from "lucide-react";
import { useRef, useState } from "react";

const navigation = [
  { href: "#about", label: "เกี่ยวกับงาน" },
  { href: "#program", label: "กำหนดการ" },
  { href: "#venue", label: "สถานที่" },
  { href: "#partners", label: "ผู้สนับสนุน" },
];

export function SiteNavigation() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <>
      <nav aria-label="เมนูหลัก" className="hidden items-center gap-7 md:flex lg:gap-9">
        {navigation.map(({ href, label }) => (
          <a key={href} href={href} className="nav-link rounded-sm text-label font-medium">
            {label}
          </a>
        ))}
      </nav>
      <a href="#registration" className="button button-primary hidden md:inline-flex">
        ลงทะเบียน
      </a>

      <div
        className="md:hidden"
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            setOpen(false);
            toggle.current?.focus();
          }
        }}
      >
        <button
          type="button"
          ref={toggle}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "ปิดเมนู" : "เปิดเมนู"}
          className="grid size-11 place-items-center rounded-md border border-border-control text-text-heading"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
        <nav
          id="mobile-navigation"
          aria-label="เมนูหลัก"
          hidden={!open}
          className="absolute inset-x-0 top-full border-b border-border bg-surface p-5 shadow-2"
        >
          {navigation.map(({ href, label }) => (
            <a key={href} href={href} className="nav-link block px-2 py-3" onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          <a href="#registration" className="button button-primary mt-3 w-full" onClick={() => setOpen(false)}>
            ลงทะเบียน
          </a>
        </nav>
      </div>
    </>
  );
}
