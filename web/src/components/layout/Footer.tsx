"use client";

import React, { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useAppState } from "@/context/AppStateContext";
import { useCatalog } from "@/context/CatalogContext";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { TelegramIcon, WhatsAppIcon } from "@/components/ui/Icons";

function getSriLankaTimeState(): { time: string; online: boolean } {
  const now = new Date();
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  const hourStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    hour: "2-digit",
    hour12: false,
  }).format(now);
  const hour = Number.parseInt(hourStr, 10);
  return { time, online: hour >= 8 && hour < 22 };
}

function PhoneIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  );
}

function MailIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <polyline points="3 7 12 13 21 7" />
    </svg>
  );
}

function PinIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function ArrowUpRightIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="8 7 17 7 17 16" />
    </svg>
  );
}

function ArrowUpIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  );
}

export function Footer() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");
  const { openConversionModal, currency } = useAppState();
  const { packages, settings } = useCatalog();
  const [slTime, setSlTime] = useState<{ time: string; online: boolean } | null>(null);

  const isRussian = locale === "ru";

  const exploreLinks = [
    { href: "/", label: tNav("home") },
    { href: "/map", label: tNav("map") },
    { href: "/packages", label: tNav("packages") },
    { href: "/adventure", label: tNav("adventure") },
    { href: "/build-your-trip", label: tNav("buildTrip") },
    { href: "/rentals", label: tNav("rentals") },
    { href: "/fleet", label: tNav("fleet") },
    { href: "/contact", label: t("visitHeading") },
  ] as const;

  useEffect(() => {
    const syncClock = () => setSlTime(getSriLankaTimeState());
    syncClock();
    const timer = window.setInterval(syncClock, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const handleMessengerClick = (channel: "whatsapp" | "telegram") => {
    openConversionModal({
      channel,
      title: t("whatsappModalTitle"),
      lines: [
        { label: t("visitHeading"), value: t("visitCity") },
        { label: "Currency", value: currency },
      ],
      messagePreview: t("whatsappModalMessage"),
    });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative w-full overflow-hidden bg-[#0D261C] text-[#F7F1E5] mt-12">
      {/* Subtle Top Atmospheric Forest Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full opacity-35 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(21, 56, 42, 0.95) 0%, rgba(13, 38, 28, 0) 72%)",
        }}
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 md:px-6 pt-14 md:pt-20">
        {/* TOP CTA ROW: AYUBOWAN HEADLINE + CONTACT CARDS */}
        <div className="pb-12 md:pb-14 border-b border-[#EFE6D5]/12 flex flex-col xl:flex-row xl:items-end justify-between gap-8 xl:gap-10">
          <div className="max-w-lg">
            <span className="block text-[11px] font-bold uppercase tracking-[0.22em] text-[#E09F3E] mb-3.5">
              {t("eyebrow")}
            </span>
            <h2 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[54px] tracking-tight leading-[1.04] text-[#F7F1E5]">
              {t("headline1")}
              <br />
              {t("headline2")}
              <br />
              <span className="text-[#E09F3E]">{t("headline3")}</span>
            </h2>
          </div>

          {/* Interactive Contact Cards (Adds Telegram prominently on Russian pages) */}
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              isRussian ? "xl:grid-cols-2" : "sm:grid-cols-3"
            } gap-3 xl:gap-3.5 w-full xl:w-auto`}
          >
            {isRussian && (
              <button
                type="button"
                onClick={() => handleMessengerClick("telegram")}
                className="group rounded-2xl bg-[#15382A]/85 hover:bg-[#1B4635] border border-[#229ED9]/45 hover:border-[#229ED9] px-4 py-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <span className="w-10 h-10 rounded-xl bg-[#229ED9] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <TelegramIcon className="w-5 h-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8D3CD]">
                    {t("telegramLabel")}
                  </span>
                  <span className="block text-xs sm:text-sm font-bold text-[#F7F1E5] group-hover:text-[#E09F3E] transition-colors truncate mt-0.5">
                    {t("telegramAction")}
                  </span>
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleMessengerClick("whatsapp")}
              className="group rounded-2xl bg-[#15382A]/85 hover:bg-[#1B4635] border border-[#EFE6D5]/12 hover:border-[#D4A017]/60 px-4 py-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer"
            >
              <span className="w-10 h-10 rounded-xl bg-[#16A34A] text-white flex items-center justify-center shrink-0 shadow-sm">
                <WhatsAppIcon className="w-5 h-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8D3CD]">
                  {t("whatsappLabel")}
                </span>
                <span className="block text-xs sm:text-sm font-bold text-[#F7F1E5] group-hover:text-[#E09F3E] transition-colors truncate mt-0.5">
                  {t("whatsappAction")}
                </span>
              </span>
            </button>

            <a
              href={`tel:+${settings.whatsappNumber}`}
              className="group rounded-2xl bg-[#15382A]/85 hover:bg-[#1B4635] border border-[#EFE6D5]/12 hover:border-[#D4A017]/60 px-4 py-3.5 flex items-center gap-3.5 text-left transition-all"
            >
              <span className="w-10 h-10 rounded-xl bg-[#1E5640] text-[#E09F3E] border border-[#EFE6D5]/12 flex items-center justify-center shrink-0">
                <PhoneIcon className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8D3CD]">
                  {t("callLabel")}
                </span>
                <span className="block text-xs sm:text-sm font-bold text-[#F7F1E5] group-hover:text-[#E09F3E] transition-colors tabular-nums truncate mt-0.5">
                  {settings.phoneDisplay}
                </span>
              </span>
            </a>

            <a
              href={`mailto:${settings.email}`}
              className="group rounded-2xl bg-[#15382A]/85 hover:bg-[#1B4635] border border-[#EFE6D5]/12 hover:border-[#D4A017]/60 px-4 py-3.5 flex items-center gap-3.5 text-left transition-all"
            >
              <span className="w-10 h-10 rounded-xl bg-[#D4A017] text-[#0D261C] flex items-center justify-center shrink-0 shadow-sm">
                <MailIcon className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8D3CD]">
                  {t("emailLabel")}
                </span>
                <span className="block text-xs sm:text-sm font-bold text-[#F7F1E5] group-hover:text-[#E09F3E] transition-colors truncate mt-0.5">
                  {settings.email}
                </span>
              </span>
            </a>
          </div>
        </div>

        {/* MIDDLE 4-COLUMN BRAND, EXPLORE, PACKAGES & VISIT GRID */}
        <div className="py-12 md:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Col 1: Brand Summary + Live Sri Lanka Local Time */}
          <div className="lg:col-span-4 flex flex-col items-start gap-5">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <BrandLogo
                className="w-11 h-11 ring-1 ring-[#D4A017]/70 shadow-md"
                sizes="44px"
              />
              <span className="leading-tight">
                <span className="block font-display font-extrabold text-base tracking-tight text-[#F7F1E5]">
                  TrueWay <span className="text-[#E09F3E]">Lanka</span>
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C8D3CD] mt-0.5">
                  {t("brandSubtitle")}
                </span>
              </span>
            </Link>

            <p className="text-xs sm:text-sm text-[#C8D3CD] leading-relaxed max-w-xs text-pretty">
              {t("brandDesc")}
            </p>

            {/* Live Sri Lanka Time Widget */}
            <div className="inline-flex items-center gap-4 rounded-2xl bg-[#15382A]/85 border border-[#EFE6D5]/12 px-4 py-3">
              <span className="font-display font-extrabold text-2xl tracking-tight text-[#F7F1E5] tabular-nums leading-none">
                {slTime?.time ?? "--:--"}
              </span>
              <span className="h-7 w-px bg-[#EFE6D5]/15" aria-hidden="true" />
              <div className="flex flex-col gap-0.5">
                <span className="text-[11px] font-medium text-[#C8D3CD] leading-none">
                  {t("localTimeLabel")}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4ADE80] mt-1 leading-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" aria-hidden="true" />
                  <span>
                    {slTime === null || slTime.online ? t("teamOnline") : t("support247")}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Col 2: Explore */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C8D3CD]/75">
              {t("exploreHeading")}
            </h3>
            <ul className="flex flex-col gap-2.5">
              {exploreLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-[#EFE6D5]/85 hover:text-[#E09F3E] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Tour Packages with Circular Duration Badges */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C8D3CD]/75">
              {t("packagesHeading")}
            </h3>
            <ul className="flex flex-col gap-2.5">
              {packages.map((pkg) => {
                const days = pkg.nights + 1;
                return (
                  <li key={pkg.id}>
                    <Link
                      href={`/build-your-trip?package=${pkg.id}`}
                      className="group flex items-center justify-between gap-3 text-sm text-[#EFE6D5]/85 hover:text-[#E09F3E] transition-colors"
                    >
                      <span className="truncate">{pkg.title}</span>
                      <span className="w-7 h-7 rounded-full bg-[#15382A] group-hover:bg-[#D4A017] text-[#C8D3CD] group-hover:text-[#0D261C] border border-[#EFE6D5]/10 text-[10px] font-bold tabular-nums flex items-center justify-center shrink-0 transition-colors">
                        {days}D
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Col 4: Visit + Plan Your Trip CTA */}
          <div className="lg:col-span-3 flex flex-col items-start gap-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C8D3CD]/75">
              {t("visitHeading")}
            </h3>

            <div className="flex flex-col gap-2.5">
              <div className="inline-flex items-start gap-2 text-sm font-medium text-[#F7F1E5]">
                <PinIcon className="w-4 h-4 text-[#E09F3E] shrink-0 mt-0.5" />
                <span>{t("visitCity")}</span>
              </div>
              <p className="text-xs text-[#C8D3CD] leading-relaxed">{t("visitHours")}</p>
            </div>

            <Link
              href="/build-your-trip"
              className="group mt-2 inline-flex items-center gap-3 pl-5 pr-1.5 py-1.5 rounded-full bg-[#FFFDFC] hover:bg-[#F7F1E5] text-[#0D261C] text-xs sm:text-sm font-bold shadow-md transition-colors whitespace-nowrap"
            >
              <span>{t("planTrip")}</span>
              <span className="w-8 h-8 rounded-full bg-[#D4A017] group-hover:bg-[#E09F3E] text-[#0D261C] flex items-center justify-center transition-colors">
                <ArrowUpRightIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* MONUMENTAL BRAND WATERMARK */}
      <div
        aria-hidden="true"
        className="relative z-10 w-full max-w-[1440px] mx-auto px-3 pt-2 overflow-hidden select-none pointer-events-none"
      >
        <p className="font-display font-black uppercase text-center tracking-[-0.03em] leading-[0.82] text-[#F7F1E5]/[0.06] whitespace-nowrap text-[clamp(2.5rem,11vw,10.2rem)]">
          TRUEWAY LANKA
        </p>
      </div>

      {/* BOTTOM LEGAL & BACK-TO-TOP BAR */}
      <div className="relative z-10 border-t border-[#EFE6D5]/10">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-5 pr-16 sm:pr-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#C8D3CD]/80">
          <span>{t("rights")}</span>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/packages" className="hover:text-[#F7F1E5] transition-colors">
              {tNav("packages")}
            </Link>
            <Link href="/rentals" className="hover:text-[#F7F1E5] transition-colors">
              {tNav("rentals")}
            </Link>
            <Link href="/contact" className="hover:text-[#F7F1E5] transition-colors">
              {t("visitHeading")}
            </Link>

            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-2 font-semibold text-[#F7F1E5] hover:text-[#E09F3E] transition-colors cursor-pointer"
            >
              <span>{t("backToTop")}</span>
              <span className="w-7 h-7 rounded-full border border-[#EFE6D5]/20 group-hover:border-[#E09F3E] flex items-center justify-center transition-colors">
                <ArrowUpIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
