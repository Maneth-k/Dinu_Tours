"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppState } from "@/context/AppStateContext";
import type { CurrencyCode } from "@/data/destinations";
import { CloseIcon, CompassIcon, MenuIcon } from "@/components/ui/Icons";

const NAV_LINKS = [
  { href: "/packages", label: "Packages" },
  { href: "/build-your-trip", label: "Build a Trip" },
  { href: "/rentals", label: "Rent a Ride" },
  { href: "/fleet", label: "Our Fleet" },
];

export function Navbar() {
  const pathname = usePathname();
  const { currency, setCurrency, lang, setLang, themeMode, toggleThemeMode } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-wf-bg border-b border-wf-border-subtle">
      {/* Subtle Wireframe Context Strip */}
      <div className="bg-wf-surface border-b border-wf-border-subtle">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 h-8 flex items-center justify-between text-xs text-wf-muted">
          <span className="truncate font-medium">
            WIREFRAME PROTOTYPE • Interactive Navigation &amp; Layout Sign-off
          </span>
          <button
            type="button"
            onClick={toggleThemeMode}
            className="inline-flex items-center gap-1.5 rounded-full border border-wf-border bg-wf-bg px-2.5 py-0.5 text-[11px] font-medium text-wf-ink hover:border-wf-ink transition-colors shrink-0"
            title="Switch between pure wireframe and design.md teal color hint"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                themeMode === "color-hint" ? "bg-[#0F766E]" : "bg-wf-ink"
              }`}
            />
            {themeMode === "wireframe" ? "Mode: Wireframe" : "Mode: Color Hint"}
          </button>
        </div>
      </div>

      {/* Main Sticky Nav Bar (72px height) */}
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 h-[64px] md:h-[72px] flex items-center justify-between gap-3">
        {/* Left: Brand Logo Placeholder */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-lg border border-dashed border-wf-border bg-wf-surface flex items-center justify-center text-wf-ink">
            <CompassIcon className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-sm font-semibold tracking-tight text-wf-ink leading-none">
              CEYLON TRAILS
            </span>
            <span className="text-[11px] text-wf-muted mt-0.5">Logo Placeholder</span>
          </div>
        </Link>

        {/* Center: 4 Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-sm font-medium transition-colors py-1 ${
                  active
                    ? "text-wf-accent underline decoration-2 underline-offset-8"
                    : "text-wf-ink hover:text-wf-muted"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Language Toggle Pill: EN | සිං */}
          <div
            className="inline-flex items-center rounded-full border border-wf-border-subtle bg-wf-surface p-0.5"
            role="group"
            aria-label="Language switcher (wireframe placeholder)"
            title={lang === "si" ? "Sinhala translation applied in final build" : "Language toggle"}
          >
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                lang === "en" ? "bg-wf-accent text-wf-on-accent" : "text-wf-muted hover:text-wf-ink"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang("si")}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                lang === "si" ? "bg-wf-accent text-wf-on-accent" : "text-wf-muted hover:text-wf-ink"
              }`}
            >
              සිං
            </button>
          </div>

          {/* Currency Switcher Dropdown */}
          <label htmlFor="global-currency" className="sr-only">
            Currency
          </label>
          <select
            id="global-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="rounded-lg border border-wf-border-subtle bg-wf-surface text-wf-ink text-xs md:text-sm font-medium px-2.5 py-1.5 focus:outline-none focus:border-wf-accent"
          >
            <option value="LKR">LKR</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>

          {/* Primary CTA (Desktop) */}
          <Link
            href="/build-your-trip"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-wf-accent text-wf-on-accent text-sm font-medium px-4 py-2 hover:opacity-90 transition-opacity"
          >
            Plan My Trip
          </Link>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="md:hidden w-9 h-9 rounded-lg border border-wf-border-subtle bg-wf-surface flex items-center justify-center text-wf-ink"
          >
            {mobileOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-wf-border-subtle bg-wf-surface px-4 py-3 flex flex-col gap-2"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  active
                    ? "bg-wf-bg border border-wf-accent text-wf-accent"
                    : "text-wf-ink hover:bg-wf-bg"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/build-your-trip"
            onClick={() => setMobileOpen(false)}
            className="mt-1 w-full inline-flex items-center justify-center rounded-lg bg-wf-accent text-wf-on-accent text-sm font-medium py-2.5"
          >
            Plan My Trip
          </Link>
        </nav>
      )}
    </header>
  );
}
