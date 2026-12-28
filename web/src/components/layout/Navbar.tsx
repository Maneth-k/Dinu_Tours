"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_METADATA, routing, type AppLocale } from "@/i18n/routing";
import { useAppState } from "@/context/AppStateContext";
import { CloseIcon, GlobeIcon, MenuIcon } from "@/components/ui/Icons";
import { BrandLogo } from "@/components/ui/BrandLogo";

const SCROLL_ENTER_PX = 24;
const SCROLL_EXIT_PX = 8;

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("nav");
  const { splashDone } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  const isHome = pathname === "/";

  const navLinks = [
    { href: "/", label: t("home") },
    { href: "/map", label: t("map") },
    { href: "/packages", label: t("packages") },
    { href: "/adventure", label: t("adventure") },
    { href: "/build-your-trip", label: t("buildTrip") },
    { href: "/rentals", label: t("rentals") },
    { href: "/fleet", label: t("fleet") },
  ] as const;

  useEffect(() => {
    let rafId: number | null = null;

    const syncScroll = () => {
      rafId = null;
      const y = window.scrollY;
      setIsScrolled((prev) => (prev ? y > SCROLL_EXIT_PX : y > SCROLL_ENTER_PX));
    };

    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncScroll);
    };

    scheduleSync();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    return () => {
      window.removeEventListener("scroll", scheduleSync);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLangMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const switchLocale = (nextLocale: AppLocale) => {
    setLangMenuOpen(false);
    setMobileOpen(false);
    if (nextLocale === locale) return;
    try {
      window.localStorage.setItem("trueway_lang_banner_dismissed", "1");
    } catch {
      // ignore
    }
    const query = typeof window !== "undefined" ? window.location.search : "";
    router.replace(`${pathname}${query}`, { locale: nextLocale });
  };

  return (
    <header
      className={`${
        isHome
          ? `fixed top-0 inset-x-0 z-40 transition-[opacity,transform] duration-700 ease-out ${
              splashDone
                ? "opacity-100 translate-y-0"
                : "opacity-0 -translate-y-3 pointer-events-none"
            }`
          : "sticky top-0 z-40"
      } pointer-events-none flex flex-col items-center px-3 sm:px-4`}
    >
      {/* Motion Shell: Docked at top -> Floating pill with all-side margins on scroll */}
      <div
        data-scrolled={isScrolled ? "true" : "false"}
        className="tw-navbar-shell flex flex-col items-center"
      >
        <div className="tw-navbar-surface pointer-events-auto w-full flex items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-7 py-2 sm:py-2.5 text-[#15382A]">
          {/* TrueWay Lanka Brand Emblem & Name */}
          <Link href="/" className="inline-flex items-center gap-2 sm:gap-3 min-w-0 shrink group">
            <BrandLogo
              className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 ring-1 ring-[#D4C4A8] shadow-sm"
              sizes="(max-width: 639px) 36px, 40px"
              priority
            />
            <span className="leading-tight min-w-0">
              <span className="block font-display font-bold text-[13px] sm:text-sm text-[#15382A] tracking-wide whitespace-nowrap">
                TrueWay Lanka
              </span>
              <span className="block text-[9px] sm:text-[10px] font-medium tracking-wider sm:tracking-widest text-[#465C50] uppercase truncate">
                {t("brandSubtitle")}
              </span>
            </span>
          </Link>

          {/* Centered Navigation Links */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`px-3.5 py-2 rounded-full text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? "bg-[#D4A017] text-[#0D261C]"
                      : "text-[#15382A] hover:bg-[#EFE6D5]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Native-Name Language Switcher + Mobile Menu Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop / Tablet Language Dropdown (Native names, no country flags) */}
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={langMenuOpen}
                aria-label={t("languageLabel")}
                className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[#15382A] transition-colors cursor-pointer"
              >
                <GlobeIcon className="w-3.5 h-3.5 text-[#A0762A] shrink-0" />
                <span className="sm:hidden">{LOCALE_METADATA[locale].shortCode}</span>
                <span className="hidden sm:inline">{LOCALE_METADATA[locale].nativeName}</span>
                <svg
                  className={`w-3 h-3 text-[#465C50] transition-transform duration-200 ${
                    langMenuOpen ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label={t("languageLabel")}
                  className="absolute right-0 mt-2 w-40 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#D4C4A8] shadow-[0_18px_40px_rgba(13,38,28,0.22)] p-1.5 flex flex-col gap-0.5 z-50"
                >
                  {routing.locales.map((code) => {
                    const selected = code === locale;
                    const meta = LOCALE_METADATA[code];
                    return (
                      <button
                        key={code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => switchLocale(code)}
                        className={`w-full rounded-xl px-3 py-2 text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#0D261C] text-[#F7F1E5]"
                            : "text-[#15382A] hover:bg-[#EFE6D5]"
                        }`}
                      >
                        <span>{meta.nativeName}</span>
                        <span
                          className={`text-[10px] font-bold tracking-wider ${
                            selected ? "text-[#E09F3E]" : "text-[#465C50]"
                          }`}
                        >
                          {meta.shortCode}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
              aria-expanded={mobileOpen}
              className="lg:hidden w-9 h-9 rounded-full bg-[#EFE6D5] border border-[#D4C4A8] flex items-center justify-center text-[#15382A] cursor-pointer"
            >
              {mobileOpen ? <CloseIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer (moves in lockstep with floating navbar) */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="pointer-events-auto lg:hidden w-full mt-2.5 rounded-3xl bg-white/95 backdrop-blur-xl border border-[#D4C4A8]/90 p-3 shadow-[0_20px_50px_-10px_rgba(13,38,28,0.28)] flex flex-col gap-1.5"
          >
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[#D4A017] text-[#0D261C]"
                      : "text-[#15382A] hover:bg-[#EFE6D5]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
