"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useAppState } from "@/context/AppStateContext";
import { useCatalog } from "@/context/CatalogContext";
import {
  DESTINATIONS,
  type CurrencyCode,
  type VibeId,
} from "@/data/destinations";
import { VIBES, type TravelPackage } from "@/data/packages";
import { PackageCard } from "@/components/packages/PackageCard";
import { PackageDetailDrawer } from "@/components/packages/PackageDetailDrawer";
import { PackageCompareModal } from "@/components/packages/PackageCompareModal";
import {
  ArrowRightIcon,
  CloseIcon,
  CompassIcon,
  SlidersIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

type DurationFilter = "all" | "short" | "medium" | "long";
type SortOption = "recommended" | "priceAsc" | "priceDesc" | "durationAsc";

const CURRENCIES: CurrencyCode[] = ["USD", "EUR", "LKR"];

function SearchIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.2" y2="16.2" />
    </svg>
  );
}

function ChevronDownIcon({ className = "w-4 h-4" }: { className?: string }) {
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
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export function PackagesPageClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("packagesPage");
  const searchParams = useSearchParams();
  const initialVibe = searchParams.get("vibe") as VibeId | null;
  const initialStop = searchParams.get("stop");

  const { currency, setCurrency, formatPrice, openConversionModal } = useAppState();
  const { packages, destinations } = useCatalog();

  const [selectedVibe, setSelectedVibe] = useState<VibeId | "all">(
    initialVibe && VIBES.some((v) => v.id === initialVibe) ? initialVibe : "all",
  );
  const [selectedStop, setSelectedStop] = useState<string>(
    initialStop && DESTINATIONS.some((d) => d.id === initialStop) ? initialStop : "all",
  );
  const [durationFilter, setDurationFilter] = useState<DurationFilter>("all");
  const [specialOnly, setSpecialOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("recommended");

  const [previewPackage, setPreviewPackage] = useState<TravelPackage | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const isRussian = locale === "ru";

  const vibeCounts = useMemo(() => {
    const counts: Record<VibeId | "all", number> = {
      all: packages.length,
      beach: 0,
      hill: 0,
      wildlife: 0,
      family: 0,
    };
    for (const pkg of packages) {
      counts[pkg.vibe] += 1;
    }
    return counts;
  }, [packages]);

  const filteredPackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = packages.filter((pkg) => {
      if (selectedVibe !== "all" && pkg.vibe !== selectedVibe) return false;
      if (selectedStop !== "all" && !pkg.stops.includes(selectedStop)) return false;
      if (specialOnly && !pkg.isSpecialOffer) return false;

      const days = pkg.nights + 1;
      if (durationFilter === "short" && days > 3) return false;
      if (durationFilter === "medium" && (days < 4 || days > 5)) return false;
      if (durationFilter === "long" && days < 6) return false;

      if (q) {
        const stopText = pkg.stops
          .map((id) => {
            const d = destinations.find((dest) => dest.id === id);
            return d ? `${d.name} ${d.landmark} ${d.region} ${d.keywords.join(" ")}` : id;
          })
          .join(" ");
        const hay = [
          pkg.title,
          pkg.summary,
          pkg.durationLabel,
          pkg.vehicleLabel,
          pkg.stayLabel,
          pkg.guideLabel,
          ...pkg.highlights,
          stopText,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === "priceAsc") return a.startingLkr - b.startingLkr;
      if (sortBy === "priceDesc") return b.startingLkr - a.startingLkr;
      if (sortBy === "durationAsc") return a.nights - b.nights;
      const scoreA = (a.featured ? 2 : 0) + (a.isSpecialOffer ? 1 : 0);
      const scoreB = (b.featured ? 2 : 0) + (b.isSpecialOffer ? 1 : 0);
      return scoreB - scoreA;
    });
  }, [packages, destinations, selectedVibe, selectedStop, durationFilter, specialOnly, searchQuery, sortBy]);

  const comparePackages = useMemo(
    () =>
      compareIds
        .map((id) => packages.find((p) => p.id === id))
        .filter((p): p is TravelPackage => Boolean(p)),
    [compareIds, packages],
  );

  const hasActiveFilters =
    selectedVibe !== "all" ||
    selectedStop !== "all" ||
    durationFilter !== "all" ||
    specialOnly ||
    searchQuery.trim().length > 0;

  const resetAllFilters = () => {
    setSelectedVibe("all");
    setSelectedStop("all");
    setDurationFilter("all");
    setSpecialOnly(false);
    setSearchQuery("");
    setSortBy("recommended");
  };

  const toggleCompare = (pkgId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(pkgId)) {
        return prev.filter((id) => id !== pkgId);
      }
      if (prev.length >= 3) return prev;
      return [...prev, pkgId];
    });
  };

  const handleEnquirePackage = (pkg: TravelPackage) => {
    const route = pkg.stops
      .map((id) => destinations.find((d) => d.id === id)?.name ?? id)
      .join(" → ");
    const priceLabel = formatPrice(pkg.startingLkr);

    openConversionModal({
      channel: isRussian ? "telegram" : "whatsapp",
      title: t("modal.title", { title: pkg.title }),
      lines: [
        { label: t("modal.package"), value: pkg.title },
        { label: t("modal.duration"), value: pkg.durationLabel },
        { label: t("modal.route"), value: route },
        { label: t("modal.vehicle"), value: `${pkg.vehicleLabel} (${pkg.paxRange})` },
        { label: t("modal.estimate"), value: `${priceLabel} (${currency})` },
      ],
      messagePreview: t("modal.message", {
        title: pkg.title,
        duration: pkg.durationLabel,
        route,
        price: priceLabel,
      }),
    });
  };

  const handleDirectDeskInquiry = () => {
    openConversionModal({
      channel: isRussian ? "telegram" : "whatsapp",
      title: t("bottomCta.secondary"),
      lines: [
        { label: t("currencyLabel"), value: currency },
        { label: t("compareFields.actions"), value: t("bottomCta.eyebrow") },
      ],
      messagePreview: t("modal.message", {
        title: t("bottomCta.eyebrow"),
        duration: "Custom",
        route: "Sri Lanka",
        price: currency,
      }),
    });
  };

  const selectedStopName =
    selectedStop !== "all"
      ? destinations.find((d) => d.id === selectedStop)?.name ?? selectedStop
      : "";

  const flexibilityItems = [
    {
      id: "hotels",
      title: t("flexibility.p1Title"),
      desc: t("flexibility.p1Desc"),
      icon: (
        <svg
          className="w-5 h-5 text-[#A0762A]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7" />
          <path d="M3 14h18" />
          <path d="M7 9V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2" />
        </svg>
      ),
    },
    {
      id: "vehicles",
      title: t("flexibility.p2Title"),
      desc: t("flexibility.p2Desc"),
      icon: (
        <svg
          className="w-5 h-5 text-[#A0762A]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 14l1.5-5h11L19 14v4H5v-4z" />
          <circle cx="7.5" cy="18" r="1.5" />
          <circle cx="16.5" cy="18" r="1.5" />
          <line x1="5" y1="14" x2="19" y2="14" />
        </svg>
      ),
    },
    {
      id: "pricing",
      title: t("flexibility.p3Title"),
      desc: t("flexibility.p3Desc"),
      icon: (
        <svg
          className="w-5 h-5 text-[#A0762A]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M14.5 9.5a2.5 2.5 0 0 0-5 0c0 2.5 5 1.5 5 4.5a2.5 2.5 0 0 1-5 0" />
          <line x1="12" y1="6" x2="12" y2="7.5" />
          <line x1="12" y1="16.5" x2="12" y2="18" />
        </svg>
      ),
    },
    {
      id: "confirm",
      title: t("flexibility.p4Title"),
      desc: t("flexibility.p4Desc"),
      icon: (
        <svg
          className="w-5 h-5 text-[#A0762A]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3l7 3v5c0 4.8-3 8.6-7 10-4-1.4-7-5.2-7-10V6l7-3Z" />
          <polyline points="9.2 12.2 11.2 14.2 15.2 10.2" />
        </svg>
      ),
    },
  ];

  const faqItems = [
    { q: t("faq.q1"), a: t("faq.a1") },
    { q: t("faq.q2"), a: t("faq.a2") },
    { q: t("faq.q3"), a: t("faq.a3") },
    { q: t("faq.q4"), a: t("faq.a4") },
  ];

  return (
    <main className="flex-1 w-full">
      {/* EDITORIAL HERO STAGE + DOCKED DISCOVERY DECK */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-5 md:pt-7 pb-4">
        <div className="relative overflow-hidden rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#0D261C]/15 shadow-[0_24px_60px_rgba(13,38,28,0.18)]">
          {/* Scenic Backdrop */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg"
              alt="Aerial golden-hour coastline of southern Sri Lanka"
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(96deg, rgba(13, 38, 28, 0.94) 0%, rgba(13, 38, 28, 0.78) 54%, rgba(13, 38, 28, 0.42) 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(13, 38, 28, 0.35) 0%, rgba(13, 38, 28, 0.14) 45%, rgba(13, 38, 28, 0.92) 100%)",
              }}
            />
          </div>

          {/* Upper Hero Copy + Quick Stats */}
          <div className="relative z-10 px-6 sm:px-8 lg:px-10 pt-8 sm:pt-10 lg:pt-12 pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl flex flex-col items-start gap-4">
              <div className="inline-flex items-center gap-2">
                <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#E09F3E]">
                  {t("eyebrow")}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.04] text-[#F7F1E5]">
                {t("headingLead")}{" "}
                <span className="text-[#E09F3E]">{t("headingAccent")}</span>
              </h1>

              <p className="text-sm sm:text-base text-[#EFE6D5]/90 leading-relaxed max-w-xl text-pretty">
                {t("subtitle")}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/build-your-trip"
                  className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-xs sm:text-sm font-bold shadow-md transition-colors whitespace-nowrap"
                >
                  <SlidersIcon className="w-4 h-4" />
                  <span>{t("buildFromScratch")}</span>
                  <span className="w-7 h-7 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
                    <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </Link>

                <Link
                  href="/map"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D261C]/80 hover:bg-[#15382A] backdrop-blur-md border border-[#EFE6D5]/25 text-[#F7F1E5] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <CompassIcon className="w-4 h-4 text-[#E09F3E]" />
                  <span>{t("exploreMap")}</span>
                </Link>
              </div>
            </div>

            {/* Quiet Hero Metrics */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:w-[400px] shrink-0">
              <div className="rounded-2xl bg-[#15382A]/85 backdrop-blur-md border border-[#EFE6D5]/14 px-3.5 py-3.5 flex flex-col justify-center">
                <span className="font-display font-bold text-base sm:text-lg text-[#E09F3E] tabular-nums leading-tight">
                  {t("heroStats.routesValue", { count: packages.length })}
                </span>
                <span className="mt-1 text-[11px] text-[#C8D3CD] leading-snug">
                  {t("heroStats.routesLabel")}
                </span>
              </div>
              <div className="rounded-2xl bg-[#15382A]/85 backdrop-blur-md border border-[#EFE6D5]/14 px-3.5 py-3.5 flex flex-col justify-center">
                <span className="font-display font-bold text-base sm:text-lg text-[#E09F3E] leading-tight">
                  {t("heroStats.privateValue")}
                </span>
                <span className="mt-1 text-[11px] text-[#C8D3CD] leading-snug">
                  {t("heroStats.privateLabel")}
                </span>
              </div>
              <div className="rounded-2xl bg-[#15382A]/85 backdrop-blur-md border border-[#EFE6D5]/14 px-3.5 py-3.5 flex flex-col justify-center">
                <span className="font-display font-bold text-base sm:text-lg text-[#E09F3E] leading-tight">
                  {t("heroStats.depositValue")}
                </span>
                <span className="mt-1 text-[11px] text-[#C8D3CD] leading-snug">
                  {t("heroStats.depositLabel")}
                </span>
              </div>
            </div>
          </div>

          {/* Docked Warm-White Search, Currency & Vibe Deck */}
          <div className="relative z-10 px-3 sm:px-5 pb-3 sm:pb-5">
            <div className="rounded-[20px] bg-[#FFFDFC] text-[#0D261C] border border-[#D4C4A8]/90 shadow-[0_14px_34px_rgba(13,38,28,0.28)] p-3.5 sm:p-4 flex flex-col gap-3.5">
              {/* Row 1: Search Input + Currency Switcher */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <SearchIcon className="pointer-events-none w-4 h-4 text-[#465C50] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t("searchPlaceholder")}
                    aria-label={t("searchLabel")}
                    className="w-full rounded-full border border-[#D4C4A8] bg-[#F7F1E5]/45 pl-10 pr-9 py-2.5 text-xs sm:text-sm text-[#0D261C] placeholder:text-[#465C50]/75 focus:outline-none focus:border-[#0D261C] focus:bg-[#FFFDFC] transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label={t("resetFilters")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#EFE6D5] hover:bg-[#D4C4A8] text-[#0D261C] flex items-center justify-center cursor-pointer"
                    >
                      <CloseIcon className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Live Currency Switcher */}
                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                  <span className="text-xs font-medium text-[#465C50]">
                    {t("currencyLabel")}
                  </span>
                  <div
                    role="group"
                    aria-label={t("currencyLabel")}
                    className="inline-flex items-center rounded-full border border-[#D4C4A8] bg-[#F7F1E5]/60 p-0.5"
                  >
                    {CURRENCIES.map((code) => {
                      const active = currency === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setCurrency(code)}
                          aria-pressed={active}
                          className={`rounded-full px-3 py-1.5 text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                            active
                              ? "bg-[#0D261C] text-[#F7F1E5]"
                              : "text-[#465C50] hover:text-[#0D261C]"
                          }`}
                        >
                          {code}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Row 2: Vibe Pill Tabs */}
              <div
                role="tablist"
                aria-label={t("allVibes")}
                className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedVibe === "all"}
                  onClick={() => setSelectedVibe("all")}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer shrink-0 ${
                    selectedVibe === "all"
                      ? "bg-[#0D261C] border-[#0D261C] text-[#F7F1E5]"
                      : "bg-[#FFFDFC] border-[#D4C4A8] text-[#0D261C] hover:border-[#0D261C]"
                  }`}
                >
                  <span>{t("allVibes")}</span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      selectedVibe === "all" ? "text-[#E09F3E]" : "text-[#465C50]"
                    }`}
                  >
                    {vibeCounts.all}
                  </span>
                </button>

                {VIBES.map((vibe) => {
                  const active = selectedVibe === vibe.id;
                  return (
                    <button
                      key={vibe.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedVibe(vibe.id)}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer shrink-0 ${
                        active
                          ? "bg-[#0D261C] border-[#0D261C] text-[#F7F1E5]"
                          : "bg-[#FFFDFC] border-[#D4C4A8] text-[#0D261C] hover:border-[#0D261C]"
                      }`}
                    >
                      <span>{t(`vibeLabels.${vibe.id}`)}</span>
                      <span
                        className={`text-[11px] tabular-nums ${
                          active ? "text-[#E09F3E]" : "text-[#465C50]"
                        }`}
                      >
                        {vibeCounts[vibe.id]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECONDARY FILTER CONTROLS + PACKAGE GRID */}
      <section
        aria-label={t("resultsCount", { count: filteredPackages.length })}
        className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-4 pb-12 md:pb-16 flex flex-col gap-6"
      >
        {/* Refinement Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 pb-4 border-b border-[#D4C4A8]/70">
          {/* Left: Duration Pills + Stop Selector + Special Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Duration Segmented Pills */}
            <div
              role="group"
              aria-label={t("durationLabel")}
              className="inline-flex items-center rounded-full border border-[#D4C4A8] bg-[#FFFDFC] p-0.5"
            >
              {(["all", "short", "medium", "long"] as const).map((dur) => {
                const active = durationFilter === dur;
                return (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setDurationFilter(dur)}
                    aria-pressed={active}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? "bg-[#EFE6D5] text-[#0D261C]"
                        : "text-[#465C50] hover:text-[#0D261C]"
                    }`}
                  >
                    {t(`durations.${dur}`)}
                  </button>
                );
              })}
            </div>

            {/* Destination Stop Dropdown */}
            <div className="relative">
              <select
                aria-label={t("destinationLabel")}
                value={selectedStop}
                onChange={(e) => setSelectedStop(e.target.value)}
                className="appearance-none rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] pl-3.5 pr-8 py-2 text-xs font-semibold text-[#0D261C] focus:outline-none focus:border-[#0D261C] transition-colors cursor-pointer"
              >
                <option value="all">{t("allDestinations")}</option>
                {destinations.filter((d) => d.id !== "colombo").map((dest) => (
                  <option key={dest.id} value={dest.id}>
                    {dest.name}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none w-3.5 h-3.5 text-[#465C50] absolute right-3 top-1/2 -translate-y-1/2" />
            </div>

            {/* Special Offers Toggle */}
            <button
              type="button"
              onClick={() => setSpecialOnly((prev) => !prev)}
              aria-pressed={specialOnly}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                specialOnly
                  ? "bg-[#D4A017] border-[#D4A017] text-[#0D261C]"
                  : "bg-[#FFFDFC] border-[#D4C4A8] text-[#0D261C] hover:border-[#0D261C]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  specialOnly ? "bg-[#0D261C]" : "bg-[#D4A017]"
                }`}
                aria-hidden="true"
              />
              <span>{t("specialOffersOnly")}</span>
            </button>
          </div>

          {/* Right: Result Count + Reset + Sort */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#465C50] tabular-nums">
                {t("resultsCount", { count: filteredPackages.length })}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-semibold text-[#7A4E00] hover:text-[#0D261C] underline underline-offset-4 cursor-pointer"
                >
                  {t("resetFilters")}
                </button>
              )}
            </div>

            <div className="relative">
              <select
                aria-label={t("sortLabel")}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="appearance-none rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] pl-3.5 pr-8 py-2 text-xs font-semibold text-[#0D261C] focus:outline-none focus:border-[#0D261C] transition-colors cursor-pointer"
              >
                <option value="recommended">{t("sort.recommended")}</option>
                <option value="priceAsc">{t("sort.priceAsc")}</option>
                <option value="priceDesc">{t("sort.priceDesc")}</option>
                <option value="durationAsc">{t("sort.durationAsc")}</option>
              </select>
              <ChevronDownIcon className="pointer-events-none w-3.5 h-3.5 text-[#465C50] absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        {/* Packages Grid or Empty State */}
        {filteredPackages.length === 0 ? (
          <div className="rounded-[24px] border border-[#D4C4A8] bg-[#FFFDFC] p-10 sm:p-12 text-center flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#EFE6D5] text-[#A0762A] flex items-center justify-center">
              <CompassIcon className="w-6 h-6" />
            </div>
            <div className="max-w-md flex flex-col gap-1.5">
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#0D261C]">
                {t("emptyState.title")}
              </h2>
              <p className="text-xs sm:text-sm text-[#465C50] leading-relaxed">
                {t("emptyState.subtitle")}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={resetAllFilters}
                className="rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0D261C] transition-colors cursor-pointer"
              >
                {t("emptyState.showAll")}
              </button>
              <Link
                href={
                  selectedStop !== "all"
                    ? `/build-your-trip?stop=${selectedStop}`
                    : "/build-your-trip"
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5] px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>
                  {selectedStop !== "all"
                    ? t("emptyState.buildWithStop", { stop: selectedStopName })
                    : t("buildFromScratch")}
                </span>
                <ArrowRightIcon className="w-4 h-4 text-[#E09F3E]" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredPackages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                formattedPrice={formatPrice(pkg.startingLkr)}
                isComparing={compareIds.includes(pkg.id)}
                compareDisabled={compareIds.length >= 3}
                onToggleCompare={toggleCompare}
                onPreview={setPreviewPackage}
                onEnquire={handleEnquirePackage}
              />
            ))}
          </div>
        )}

        <p className="text-xs text-[#465C50]/85">{t("footnote")}</p>
      </section>

      {/* FLEXIBILITY & TRUST STRIP */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 mb-2.5">
              <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#A0762A]">
                {t("flexibility.eyebrow")}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#0D261C]">
              {t("flexibility.heading")}
            </h2>
            <p className="text-sm sm:text-base text-[#465C50] mt-2 leading-relaxed">
              {t("flexibility.subtitle")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {flexibilityItems.map((item) => (
            <div
              key={item.id}
              className="rounded-[20px] bg-[#FFFDFC] border border-[#D4C4A8]/80 p-5 flex flex-col gap-3 shadow-[0_8px_24px_rgba(13,38,28,0.04)]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F7F1E5] border border-[#D4C4A8]/70 flex items-center justify-center">
                {item.icon}
              </div>
              <h3 className="font-display text-base font-bold text-[#0D261C] leading-snug">
                {item.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#465C50] leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CONCISE TRAVELER FAQ */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 flex flex-col gap-2.5">
            <div className="inline-flex items-center gap-2">
              <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#A0762A]">
                {t("faq.eyebrow")}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D261C] leading-tight">
              {t("faq.heading")}
            </h2>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-2.5">
            {faqItems.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl bg-[#FFFDFC] border border-[#D4C4A8]/80 overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-display text-sm sm:text-base font-bold text-[#0D261C]">
                      {item.q}
                    </span>
                    <ChevronDownIcon
                      className={`w-4 h-4 text-[#A0762A] shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-0 text-xs sm:text-sm text-[#465C50] leading-relaxed border-t border-[#D4C4A8]/45">
                      <p className="pt-3">{item.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BESPOKE ROUTE CLOSING BANNER */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-4 pb-8">
        <div className="rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/12 shadow-[0_22px_54px_rgba(13,38,28,0.18)] p-6 sm:p-9 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl flex flex-col gap-2.5">
            <span className="text-xs font-semibold text-[#E09F3E]">
              {t("bottomCta.eyebrow")}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-[#F7F1E5]">
              {t("bottomCta.heading")}
            </h2>
            <p className="text-xs sm:text-sm text-[#C8D3CD] leading-relaxed">
              {t("bottomCta.subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/build-your-trip"
              className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-xs sm:text-sm font-bold shadow-md transition-colors whitespace-nowrap"
            >
              <span>{t("bottomCta.primary")}</span>
              <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
                <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </Link>

            <button
              type="button"
              onClick={handleDirectDeskInquiry}
              className="inline-flex items-center gap-2 rounded-full bg-[#15382A] hover:bg-[#1B4635] border border-[#EFE6D5]/20 px-5 py-3 text-xs sm:text-sm font-semibold text-[#F7F1E5] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isRussian ? (
                <TelegramIcon className="w-4 h-4 text-[#38BDF8]" />
              ) : (
                <WhatsAppIcon className="w-4 h-4 text-[#4ADE80]" />
              )}
              <span>{t("bottomCta.secondary")}</span>
            </button>
          </div>
        </div>
      </section>

      {/* FLOATING COMPARE TRAY */}
      {comparePackages.length > 0 && (
        <div className="fixed bottom-5 left-4 right-20 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-40">
          <div className="rounded-full bg-[#0D261C] text-[#F7F1E5] border border-[#D4A017]/55 shadow-[0_18px_46px_rgba(13,38,28,0.38)] px-3.5 py-2 flex items-center justify-between sm:justify-center gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="hidden sm:flex -space-x-2">
                {comparePackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="relative w-8 h-8 rounded-full overflow-hidden border-2 border-[#0D261C] bg-[#15382A]"
                  >
                    <Image
                      src={pkg.image}
                      alt={pkg.title}
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
              <span className="text-xs font-semibold text-[#F7F1E5] tabular-nums truncate">
                {t("compareBarCount", { count: comparePackages.length })}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                {t("compareOpen")}
              </button>
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="text-xs font-medium text-[#C8D3CD] hover:text-[#F7F1E5] px-1.5 py-1 transition-colors cursor-pointer"
              >
                {t("compareClear")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SLIDE-OVER ITINERARY PREVIEW DRAWER */}
      <PackageDetailDrawer
        pkg={previewPackage}
        formattedPrice={previewPackage ? formatPrice(previewPackage.startingLkr) : ""}
        onClose={() => setPreviewPackage(null)}
        onEnquire={(pkg) => {
          setPreviewPackage(null);
          handleEnquirePackage(pkg);
        }}
      />

      {/* SIDE-BY-SIDE COMPARISON MODAL */}
      <PackageCompareModal
        packages={comparePackages}
        isOpen={compareOpen}
        formatPrice={formatPrice}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => {
          setCompareIds((prev) => {
            const next = prev.filter((item) => item !== id);
            if (next.length === 0) setCompareOpen(false);
            return next;
          });
        }}
        onEnquire={handleEnquirePackage}
      />
    </main>
  );
}
