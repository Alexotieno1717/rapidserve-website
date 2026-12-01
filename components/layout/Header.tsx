"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { NAV_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const navId = useId();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="relative z-30 flex items-center justify-between gap-4 border-b border-rs-gold bg-[rgba(255,252,244,0.98)] px-[clamp(1.2rem,6vw,6rem)] py-4 backdrop-blur-md">
      <Logo />
      <button
        ref={menuButtonRef}
        type="button"
        aria-expanded={open}
        aria-controls={navId}
        onClick={() => setOpen((o) => !o)}
        className="hidden min-h-11 cursor-pointer touch-manipulation border border-rs-ink bg-transparent px-[0.7rem] py-[0.55rem] font-sans text-rs-ink max-[820px]:block"
      >
        Menu
      </button>
      <nav
        id={navId}
        className={cn(
          "flex items-center gap-[1.2rem]",
          "max-[980px]:gap-3",
          "max-[820px]:absolute max-[820px]:top-full max-[820px]:left-0 max-[820px]:right-0 max-[820px]:max-h-[calc(100dvh-6rem)] max-[820px]:flex-col max-[820px]:items-stretch max-[820px]:overflow-y-auto max-[820px]:border-b max-[820px]:border-rs-line max-[820px]:bg-rs-paper max-[820px]:p-4",
          open ? "max-[820px]:flex" : "max-[820px]:hidden",
        )}
      >
        {NAV_ITEMS.map((item) => {
          const current = item.match ? pathname === item.match : false;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={cn(
                "text-[0.9rem] font-bold no-underline max-[980px]:text-[0.78rem] max-[820px]:p-[0.7rem]",
                current && "text-rs-red shadow-[inset_0_-2px_0_var(--color-rs-red)]",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
