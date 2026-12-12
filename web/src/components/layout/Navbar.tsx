"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppState } from "@/context/AppStateContext";
import type { CurrencyCode } from "@/data/destinations";
import { CloseIcon, CompassIcon, MenuIcon, WhatsAppIcon } from "@/components/ui/Icons";

const NAV_LINKS = [
  { href: "/packages", label: "Packages" },
  { href: "/build-your-trip", label: "Build a Trip" },
  { href: "/rentals", label: "Rent a Ride" },
  { href: "/fleet", label: "Our Fleet" },
];

export function Navbar() {
  const pathname = usePathname();
  const { currency, setCurrency, lang, setLang, openConversionModal, splashDone } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === "/";

  const openQuickWhatsApp = () => {
    openConversionModal({
      channel: "whatsapp",
      title: "Chat with TrueWay Lanka",
      lines: [
        { label: "Service", value: "Private Sri Lanka Journeys & Rentals" },
        { label: "Currency", value: currency },
      ],
      messagePreview:
        "Ayubowan TrueWay Lanka! I'd like help planning a custom Sri Lanka itinerary or rental.",
    });
  };

  if (isHome) {
    return (
      <header
        className={`fixed top-0 inset-x-0 z-40 pointer-events-none transition-all duration-700 ease-out ${
          splashDone ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-8 pt-5 flex items-center justify-between gap-3">
          {/* Left Brand Glass Pill */}
          <Link
            href="/"
            className="pointer-events-auto inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#091A2B]/75 backdrop-blur-md border border-[#FAF6EE]/15 shadow-lg shrink-0"
          >
            <span className="w-8 h-8 rounded-full bg-[#0F2942] border border-[#F26449]/40 flex items-center justify-center shrink-0">
              <CompassIcon className="w-4 h-4 text-[#F26449]" />
            </span>
            <span className="leading-tight">
              <span className="block font-display font-semibold text-sm text-[#FAF6EE] tracking-wide whitespace-nowrap">
                TrueWay Lanka
              </span>
              <span className="block text-[11px] font-medium tracking-wider text-[#B8C7D9] uppercase whitespace-nowrap">
                Private Journeys
              </span>
            </span>
          </Link>

          {/* Center Floating Navigation Pill */}
          <nav
            aria-label="Primary Navigation"
            className="pointer-events-auto hidden xl:flex items-center gap-0.5 px-1.5 py-1 rounded-full bg-[#091A2B]/75 backdrop-blur-md border border-[#FAF6EE]/15 shadow-lg"
          >
            <Link
              href="/"
              aria-current="page"
              className="px-3.5 py-1.5 rounded-full bg-[#F26449] text-[#091A2B] text-sm font-semibold whitespace-nowrap"
            >
              Home
            </Link>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-3.5 py-1.5 rounded-full text-[#E8E0D0] hover:text-[#FAF6EE] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Utility Pill Cluster */}
          <div className="pointer-events-auto flex items-center gap-1.5 px-1.5 py-1 rounded-full bg-[#091A2B]/75 backdrop-blur-md border border-[#FAF6EE]/15 shadow-lg shrink-0">
            <label htmlFor="home-currency" className="sr-only">
              Currency
            </label>
            <select
              id="home-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="hidden sm:block rounded-full bg-[#0F2942]/90 border border-[#FAF6EE]/15 text-[#FAF6EE] text-xs font-medium px-2.5 py-1.5 focus:outline-none focus:border-[#F26449] cursor-pointer"
            >
              <option value="LKR">LKR</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>

            <button
              type="button"
              onClick={openQuickWhatsApp}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#16A34A] text-[#091A2B] text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <WhatsAppIcon className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>

            <Link
              href="/build-your-trip"
              className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1 rounded-full bg-[#F26449] hover:bg-[#D94E34] text-[#091A2B] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>Plan Trip</span>
              <span className="w-7 h-7 rounded-full bg-[#091A2B] text-[#FAF6EE] flex items-center justify-center">
                <CompassIcon className="w-3.5 h-3.5" />
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              className="xl:hidden w-8 h-8 rounded-full bg-[#0F2942]/90 border border-[#FAF6EE]/15 flex items-center justify-center text-[#FAF6EE] cursor-pointer"
            >
              {mobileOpen ? <CloseIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Floating Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="pointer-events-auto xl:hidden mx-5 sm:mx-6 mt-2.5 rounded-2xl bg-[#091A2B]/95 backdrop-blur-md border border-[#FAF6EE]/15 p-3 shadow-2xl flex flex-col gap-1.5"
          >
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-semibold bg-[#F26449] text-[#091A2B]"
            >
              Home
            </Link>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#E8E0D0] hover:bg-[#0F2942] hover:text-[#FAF6EE]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 bg-wf-bg border-b border-wf-border-subtle">
      {/* Main Sticky Nav Bar (72px height) */}
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 h-[64px] md:h-[72px] flex items-center justify-between gap-3">
        {/* Left: Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-lg border border-golden-bronze/60 bg-evergreen flex items-center justify-center text-golden-bronze">
            <CompassIcon className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-sm font-semibold tracking-tight text-wf-ink leading-none">
              TrueWay Lanka
            </span>
            <span className="text-[11px] text-golden-earth font-medium mt-0.5">Private Journeys</span>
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
                    ? "text-evergreen underline decoration-golden-bronze decoration-2 underline-offset-8"
                    : "text-wf-ink hover:text-golden-earth"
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
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-evergreen text-brand-white text-sm font-medium px-4 py-2 hover:bg-golden-earth transition-colors"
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
