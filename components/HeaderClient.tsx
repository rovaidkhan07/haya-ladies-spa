"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV } from "@/lib/nav";



export default function HeaderClient() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on Escape (links close it on click)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={`sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-black/5 transition-shadow duration-300 ${
        scrolled ? "shadow-[0_8px_30px_rgba(35,35,35,0.12)]" : ""
      }`}
    >
      <div className="mx-auto max-w-[1200px] px-4 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-baseline gap-2" aria-label="Haya Ladies Spa — home">
          <span className="font-display text-3xl font-semibold text-emerald">Haya</span>
          <span className="hidden sm:inline text-xs tracking-[0.2em] uppercase text-gold-dark font-semibold">
            Ladies Spa
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm" aria-label="Primary">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={`relative py-2 transition-colors hover:text-emerald ${
                isActive(n.href) ? "text-emerald font-semibold" : ""
              }`}
            >
              {n.label}
              <span
                className={`absolute left-0 -bottom-0.5 h-0.5 bg-gold rounded transition-all duration-300 ${
                  isActive(n.href) ? "w-full" : "w-0"
                }`}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/booking" className="btn-primary px-5 py-2.5 text-sm">
            Book Now
          </Link>
          <button
            type="button"
            className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full hover:bg-sand transition-colors"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? (
                <>
                  <path d="M6 6l12 12M18 6L6 18" />
                </>
              ) : (
                <>
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" className="lg:hidden border-t border-black/5 bg-cream px-4 py-3" aria-label="Mobile">
          <ul className="flex flex-col">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(n.href) ? "page" : undefined}
                  className={`flex items-center min-h-[48px] px-3 rounded-xl transition-colors hover:bg-sand ${
                    isActive(n.href) ? "text-emerald font-semibold bg-sand" : ""
                  }`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
