"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppState } from "@/context/AppStateContext";
import { CloseIcon, MenuIcon } from "@/components/ui/Icons";
import { BrandLogo } from "@/components/ui/BrandLogo";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Packages" },
  { href: "/build-your-trip", label: "Build a Trip" },
  { href: "/rentals", label: "Rent a Ride" },
  { href: "/fleet", label: "Our Fleet" },
];

export function Navbar() {
  const pathname = usePathname();
  const { splashDone } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === "/";

  return (
    <header
      className={`${
        isHome
          ? `fixed top-0 inset-x-0 z-40 transition-all duration-700 ease-out ${
              splashDone ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3 pointer-events-none"
            }`
          : "sticky top-0 z-40"
      } pointer-events-none flex flex-col items-center px-4`}
    >
      {/* Wider Centered White Docked Navbar with Curved Bottom Edges */}
      <div className="pointer-events-auto w-full max-w-[1120px] flex items-center justify-between gap-6 px-6 sm:px-8 py-2.5 bg-white text-[#15382A] rounded-b-3xl shadow-[0_16px_40px_rgba(13,38,28,0.34)] border-x border-b border-[#D4C4A8]/80">
        {/* TrueWay Lanka Brand Emblem & Name */}
        <Link href="/" className="inline-flex items-center gap-3 shrink-0 group">
          <BrandLogo
            className="w-10 h-10 ring-1 ring-[#D4C4A8] shadow-sm"
            sizes="40px"
            priority
          />
          <span className="leading-tight">
            <span className="block font-display font-bold text-sm text-[#15382A] tracking-wide whitespace-nowrap">
              TrueWay Lanka
            </span>
            <span className="block text-[10px] font-medium tracking-widest text-[#465C50] uppercase whitespace-nowrap">
              Private Journeys
            </span>
          </span>
        </Link>

        {/* Centered Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1.5">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors whitespace-nowrap ${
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

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="lg:hidden w-9 h-9 rounded-full bg-[#EFE6D5] border border-[#D4C4A8] flex items-center justify-center text-[#15382A] cursor-pointer"
        >
          {mobileOpen ? <CloseIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="pointer-events-auto lg:hidden w-full max-w-[1120px] mt-2 rounded-2xl bg-white border border-[#D4C4A8] p-3 shadow-2xl flex flex-col gap-1.5"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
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
    </header>
  );
}
