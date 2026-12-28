"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { CurrencyCode } from "@/data/destinations";
import {
  MONTH_LABELS,
  type AdventureCategory,
  type AdventureDifficulty,
  type AdventureExperience,
} from "@/data/adventures";
import { useAppState } from "@/context/AppStateContext";
import { useCatalog } from "@/context/CatalogContext";
import { AdventureDetailDrawer } from "@/components/adventure/AdventureDetailDrawer";
import {
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  CompassIcon,
  SlidersIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

const CURRENCIES: CurrencyCode[] = ["USD", "EUR", "LKR"];

function WaveIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
      <path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
      <path d="M2 7c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
    </svg>
  );
}

function MountainIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 19l6.5-11 4.5 7 3-4.5L21 19H3Z" />
      <path d="M7.5 11.5L9.5 13l2-1.5" />
    </svg>
  );
}

function CascadeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 5h6v5c0 2.5 1.5 4.5 1.5 7.5" />
      <path d="M10 5h4v4c0 2.5 1.5 4.5 1.5 7.5" />
      <path d="M3 20c2-1 4-1 6 0s4 1 6 0 4-1 6 0" />
    </svg>
  );
}

function ShieldCheckIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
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

function getDifficultyDotClass(difficulty: AdventureDifficulty): string {
  if (difficulty === "beginner") return "bg-[#168A5B]";
  if (difficulty === "moderate") return "bg-[#D4A017]";
  return "bg-[#B85624]";
}

export function AdventurePageClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("adventurePage");
  const searchParams = useSearchParams();
  const catalogRef = useRef<HTMLElement | null>(null);

  const initialCategoryParam = searchParams.get("category");
  const initialCategory: AdventureCategory | "all" =
    initialCategoryParam === "water" ||
    initialCategoryParam === "hiking" ||
    initialCategoryParam === "canyoning"
      ? initialCategoryParam
      : "all";

  const initialDiffParam = searchParams.get("difficulty");
  const initialDifficulty: AdventureDifficulty | "all" =
    initialDiffParam === "beginner" ||
    initialDiffParam === "moderate" ||
    initialDiffParam === "challenging"
      ? initialDiffParam
      : "all";

  const { currency, setCurrency, formatPrice, openConversionModal } = useAppState();
  const { adventures, adventureSeasons, adventurePickupHubs } = useCatalog();
  const isRussian = locale === "ru";

  const [selectedCategory, setSelectedCategory] = useState<AdventureCategory | "all">(
    initialCategory,
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    AdventureDifficulty | "all"
  >(initialDifficulty);
  const [selectedDayIds, setSelectedDayIds] = useState<string[]>([]);
  const [travelers, setTravelers] = useState<number>(2);
  const [pickupHub, setPickupHub] = useState<string>("Colombo / BIA");
  const [activeAdventureId, setActiveAdventureId] = useState<string | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const categoryCounts = useMemo(() => {
    const counts: Record<AdventureCategory | "all", number> = {
      all: adventures.length,
      water: 0,
      hiking: 0,
      canyoning: 0,
    };
    for (const adv of adventures) {
      counts[adv.category] += 1;
    }
    return counts;
  }, [adventures]);

  const filteredAdventures = useMemo(() => {
    return adventures.filter((adv) => {
      if (selectedCategory !== "all" && adv.category !== selectedCategory) return false;
      if (selectedDifficulty !== "all" && adv.difficulty !== selectedDifficulty) {
        return false;
      }
      return true;
    });
  }, [adventures, selectedCategory, selectedDifficulty]);

  const selectedDayAdventures = useMemo(
    () =>
      selectedDayIds
        .map((id) => adventures.find((adv) => adv.id === id))
        .filter((adv): adv is AdventureExperience => Boolean(adv)),
    [selectedDayIds, adventures],
  );

  const bundleTotalLkr = useMemo(
    () =>
      selectedDayAdventures.reduce((sum, adv) => sum + adv.pricePerPersonLkr, 0) *
      travelers,
    [selectedDayAdventures, travelers],
  );

  const activeAdventure = useMemo(
    () => adventures.find((adv) => adv.id === activeAdventureId) ?? null,
    [activeAdventureId, adventures],
  );

  const hasActiveFilters = selectedCategory !== "all" || selectedDifficulty !== "all";

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedDifficulty("all");
  };

  const toggleInDay = (id: string) => {
    setSelectedDayIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const jumpToCategory = (category: AdventureCategory) => {
    setSelectedCategory(category);
    setSelectedDifficulty("all");
    catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleBookSingle = (adventure: AdventureExperience, count: number) => {
    const total = formatPrice(adventure.pricePerPersonLkr * count);
    openConversionModal({
      channel: isRussian ? "telegram" : "whatsapp",
      title: t("modal.singleTitle", { title: adventure.title }),
      lines: [
        { label: t("modal.activities"), value: adventure.title },
        { label: t("modal.region"), value: adventure.region },
        { label: t("modal.pickup"), value: pickupHub },
        { label: t("modal.travelers"), value: String(count) },
      ],
      totalLabel: `${total} (${currency})`,
      messagePreview: t("modal.singleMessage", {
        title: adventure.title,
        region: adventure.region,
        count,
        hub: pickupHub,
        total,
      }),
    });
  };

  const handleSendBundle = () => {
    if (selectedDayAdventures.length === 0) return;
    const names = selectedDayAdventures.map((a) => a.title).join(" + ");
    const total = formatPrice(bundleTotalLkr);
    openConversionModal({
      channel: isRussian ? "telegram" : "whatsapp",
      title: t("modal.bundleTitle"),
      lines: [
        { label: t("modal.activities"), value: names },
        { label: t("modal.pickup"), value: pickupHub },
        { label: t("modal.travelers"), value: String(travelers) },
      ],
      totalLabel: `${total} (${currency})`,
      messagePreview: t("modal.bundleMessage", {
        activities: names,
        count: travelers,
        hub: pickupHub,
        total,
      }),
    });
  };

  const handleDeskInquiry = () => {
    openConversionModal({
      channel: isRussian ? "telegram" : "whatsapp",
      title: t("bottomCta.secondary"),
      lines: [
        { label: t("modal.pickup"), value: pickupHub },
        { label: t("filters.currencyLabel"), value: currency },
      ],
      messagePreview: t("modal.deskMessage", { currency }),
    });
  };

  const safetyPillars = [
    {
      id: "guides",
      title: t("safety.p1Title"),
      desc: t("safety.p1Desc"),
      icon: <ShieldCheckIcon className="w-5 h-5 text-[#A0762A]" />,
    },
    {
      id: "gear",
      title: t("safety.p2Title"),
      desc: t("safety.p2Desc"),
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
          <path d="M4 14a8 8 0 0 1 16 0v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2Z" />
          <path d="M12 14h8" />
        </svg>
      ),
    },
    {
      id: "transfers",
      title: t("safety.p3Title"),
      desc: t("safety.p3Desc"),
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
      id: "weather",
      title: t("safety.p4Title"),
      desc: t("safety.p4Desc"),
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
          <path d="M12 3a7 7 0 0 0-7 7c0 4.5 7 11 7 11s7-6.5 7-11a7 7 0 0 0-7-7Z" />
          <circle cx="12" cy="10" r="2.2" />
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

  const heroRafting = adventures[0];

  return (
    <main className="flex-1 w-full pb-12">
      {/* ================================================================= */}
      {/* 1. EDITORIAL HERO STAGE + DOCKED EXPEDITION FINDER                */}
      {/* ================================================================= */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-5 md:pt-7 pb-5">
        <div className="relative overflow-hidden rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#0D261C]/15 shadow-[0_24px_60px_rgba(13,38,28,0.18)]">
          {/* Atmospheric Waterfall & Highland Backdrop */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/imgs/hiking.jpg"
              alt="Hiker standing on river boulders facing a misty Sri Lankan highland waterfall"
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover object-[28%_45%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(96deg, rgba(13, 38, 28, 0.95) 0%, rgba(13, 38, 28, 0.84) 52%, rgba(13, 38, 28, 0.46) 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(13, 38, 28, 0.36) 0%, rgba(13, 38, 28, 0.16) 46%, rgba(13, 38, 28, 0.94) 100%)",
              }}
            />
          </div>

          {/* Upper Hero Split: Copy Left + Featured River Run Dossier Right */}
          <div className="relative z-10 px-6 sm:px-8 lg:px-10 pt-8 sm:pt-10 lg:pt-12 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 flex flex-col items-start gap-4">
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
                <button
                  type="button"
                  onClick={() =>
                    catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }
                  className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-xs sm:text-sm font-bold shadow-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{t("primaryCta")}</span>
                  <span className="w-7 h-7 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
                    <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </button>

                <Link
                  href="/build-your-trip?preset=misty-ella"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D261C]/80 hover:bg-[#15382A] backdrop-blur-md border border-[#EFE6D5]/25 text-[#F7F1E5] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <SlidersIcon className="w-4 h-4 text-[#E09F3E]" />
                  <span>{t("secondaryCta")}</span>
                </Link>
              </div>
            </div>

            {/* Right: Signature Kitulgala Rafting Preview Card + Quiet Metrics */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setActiveAdventureId(heroRafting.id)}
                className="group relative overflow-hidden rounded-2xl border border-[#EFE6D5]/20 bg-[#15382A] text-left shadow-xl cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E09F3E]"
              >
                <div className="relative h-44 sm:h-48 w-full overflow-hidden">
                  <Image
                    src="/imgs/white-water-rafting-in-kitulgala.jpg"
                    alt={heroRafting.imageAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover object-center scale-[1.16] transition-transform duration-500 group-hover:scale-[1.21]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(13, 38, 28, 0.25) 0%, rgba(13, 38, 28, 0.12) 45%, rgba(13, 38, 28, 0.92) 100%)",
                    }}
                  />
                  <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-[#0D261C]/85 border border-[#EFE6D5]/20 px-3 py-1 text-[11px] font-semibold text-[#E09F3E]">
                    {t("heroCard.badge")}
                  </span>
                  <span className="absolute top-3 right-3 inline-flex items-center rounded-full bg-[#FFFDFC]/95 px-2.5 py-1 text-xs font-bold text-[#0D261C] tabular-nums">
                    {formatPrice(heroRafting.pricePerPersonLkr)}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-3">
                    <div>
                      <span className="block font-display font-bold text-base sm:text-lg text-[#F7F1E5] leading-snug">
                        {t("heroCard.title")}
                      </span>
                      <span className="block text-xs text-[#C8D3CD] mt-0.5 tabular-nums">
                        {t("heroCard.meta")}
                      </span>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-[#D4A017] text-[#0D261C] flex items-center justify-center shrink-0">
                      <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </button>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl bg-[#15382A]/85 backdrop-blur-md border border-[#EFE6D5]/14 px-3 py-2.5">
                  <span className="block font-display font-bold text-sm sm:text-base text-[#E09F3E] tabular-nums leading-tight">
                    {t("heroCard.stat1Value")}
                  </span>
                  <span className="block mt-0.5 text-[11px] text-[#C8D3CD] leading-snug">
                    {t("heroCard.stat1Label")}
                  </span>
                </div>
                <div className="rounded-xl bg-[#15382A]/85 backdrop-blur-md border border-[#EFE6D5]/14 px-3 py-2.5">
                  <span className="block font-display font-bold text-sm sm:text-base text-[#E09F3E] leading-tight">
                    {t("heroCard.stat2Value")}
                  </span>
                  <span className="block mt-0.5 text-[11px] text-[#C8D3CD] leading-snug">
                    {t("heroCard.stat2Label")}
                  </span>
                </div>
                <div className="rounded-xl bg-[#15382A]/85 backdrop-blur-md border border-[#EFE6D5]/14 px-3 py-2.5">
                  <span className="block font-display font-bold text-sm sm:text-base text-[#E09F3E] leading-tight">
                    {t("heroCard.stat3Value")}
                  </span>
                  <span className="block mt-0.5 text-[11px] text-[#C8D3CD] leading-snug">
                    {t("heroCard.stat3Label")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Docked Warm-White Filter & Currency Deck */}
          <div className="relative z-10 px-3 sm:px-5 pb-3 sm:pb-5">
            <div className="rounded-[20px] bg-[#FFFDFC] text-[#0D261C] border border-[#D4C4A8]/90 shadow-[0_14px_34px_rgba(13,38,28,0.28)] p-3.5 sm:p-4 flex flex-col gap-3.5">
              {/* Row 1: Terrain Category Tabs + Live Currency Switcher */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label={t("filters.categoryLabel")}
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
                >
                  {(
                    [
                      { id: "all", label: t("filters.all"), icon: <CompassIcon className="w-4 h-4" /> },
                      { id: "water", label: t("filters.water"), icon: <WaveIcon className="w-4 h-4" /> },
                      { id: "hiking", label: t("filters.hiking"), icon: <MountainIcon className="w-4 h-4" /> },
                      { id: "canyoning", label: t("filters.canyoning"), icon: <CascadeIcon className="w-4 h-4" /> },
                    ] as const
                  ).map((tab) => {
                    const active = selectedCategory === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedCategory(tab.id)}
                        className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? "bg-[#0D261C] text-[#F7F1E5] border-[#0D261C]"
                            : "bg-[#F7F1E5]/55 text-[#15382A] border-[#D4C4A8]/80 hover:border-[#0D261C]/50 hover:bg-[#EFE6D5]"
                        }`}
                      >
                        <span className={active ? "text-[#E09F3E]" : "text-[#A0762A]"}>
                          {tab.icon}
                        </span>
                        <span>{tab.label}</span>
                        <span
                          className={`text-[11px] font-bold tabular-nums ${
                            active ? "text-[#C8D3CD]" : "text-[#465C50]"
                          }`}
                        >
                          {categoryCounts[tab.id]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Live Currency Switcher */}
                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                  <span className="text-xs font-medium text-[#465C50]">
                    {t("filters.currencyLabel")}
                  </span>
                  <div
                    role="group"
                    aria-label={t("filters.currencyLabel")}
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

              {/* Row 2: Difficulty Filter Pills + Active Count */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-[#EFE6D5]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#465C50] mr-1">
                    {t("filters.difficultyLabel")}
                  </span>
                  {(
                    [
                      { id: "all", label: t("filters.diffAll") },
                      { id: "beginner", label: t("filters.beginner") },
                      { id: "moderate", label: t("filters.moderate") },
                      { id: "challenging", label: t("filters.challenging") },
                    ] as const
                  ).map((level) => {
                    const active = selectedDifficulty === level.id;
                    return (
                      <button
                        key={level.id}
                        type="button"
                        onClick={() => setSelectedDifficulty(level.id)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? "bg-[#EFE6D5] border-[#0D261C] text-[#0D261C]"
                            : "bg-[#FFFDFC] border-[#D4C4A8]/80 text-[#465C50] hover:text-[#0D261C] hover:border-[#0D261C]/40"
                        }`}
                      >
                        {level.id !== "all" && (
                          <span
                            aria-hidden="true"
                            className={`w-2 h-2 rounded-full ${getDifficultyDotClass(level.id)}`}
                          />
                        )}
                        <span>{level.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 text-xs text-[#465C50] tabular-nums">
                  <span>
                    {t("filters.showing", {
                      count: filteredAdventures.length,
                      total: adventures.length,
                    })}
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="font-semibold text-[#A0762A] hover:text-[#0D261C] underline underline-offset-4 cursor-pointer"
                    >
                      {t("filters.reset")}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. CUSTOM ADVENTURE DAY BUILDER BAR (SHOWN WHEN ITEMS SELECTED)   */}
      {/* ================================================================= */}
      {selectedDayAdventures.length > 0 && (
        <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pb-6">
          <div className="rounded-3xl bg-[#0D261C] text-[#F7F1E5] border border-[#D4A017]/40 p-5 sm:p-6 shadow-[0_18px_40px_rgba(13,38,28,0.18)] flex flex-col gap-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-[#E09F3E]">
                  {t("planner.eyebrow")}
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F7F1E5] mt-0.5">
                  {t("planner.heading", { count: selectedDayAdventures.length })}
                </h2>
                <p className="text-xs sm:text-sm text-[#C8D3CD] mt-1 max-w-2xl">
                  {t("planner.subtitle")}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDayIds([])}
                className="self-start md:self-center text-xs font-semibold text-[#C8D3CD] hover:text-[#E09F3E] transition-colors cursor-pointer"
              >
                {t("planner.clearAll")}
              </button>
            </div>

            {/* Selected Activity Chips */}
            <div className="flex flex-wrap items-center gap-2">
              {selectedDayAdventures.map((adv) => (
                <span
                  key={adv.id}
                  className="inline-flex items-center gap-2 rounded-full bg-[#15382A] border border-[#EFE6D5]/20 pl-3.5 pr-2 py-1.5 text-xs font-semibold text-[#F7F1E5]"
                >
                  <span>{adv.title}</span>
                  <span className="text-[#E09F3E] tabular-nums">
                    {formatPrice(adv.pricePerPersonLkr)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleInDay(adv.id)}
                    aria-label={`Remove ${adv.title}`}
                    className="w-5 h-5 rounded-full bg-[#0D261C] hover:bg-[#D4A017] hover:text-[#0D261C] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <CloseIcon className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            {/* Controls Row: Travelers, Pickup Hub, Live Total & Send CTA */}
            <div className="pt-4 border-t border-[#EFE6D5]/12 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-medium text-[#C8D3CD]">
                    {t("planner.travelersLabel")}
                  </span>
                  <div className="inline-flex items-center rounded-full border border-[#EFE6D5]/20 bg-[#15382A] p-0.5">
                    <button
                      type="button"
                      onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                      aria-label="Decrease travelers"
                      className="w-7 h-7 rounded-full hover:bg-[#1B4635] text-[#F7F1E5] font-bold flex items-center justify-center cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-xs font-bold tabular-nums">
                      {travelers}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTravelers((n) => Math.min(12, n + 1))}
                      aria-label="Increase travelers"
                      className="w-7 h-7 rounded-full hover:bg-[#1B4635] text-[#F7F1E5] font-bold flex items-center justify-center cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <label
                    htmlFor="adventure-pickup-hub"
                    className="text-xs font-medium text-[#C8D3CD]"
                  >
                    {t("planner.pickupLabel")}
                  </label>
                  <select
                    id="adventure-pickup-hub"
                    value={pickupHub}
                    onChange={(e) => setPickupHub(e.target.value)}
                    className="rounded-full bg-[#15382A] border border-[#EFE6D5]/20 px-3.5 py-1.5 text-xs font-semibold text-[#F7F1E5] focus:outline-none focus:border-[#E09F3E] cursor-pointer"
                  >
                    {adventurePickupHubs.map((hub) => (
                      <option key={hub} value={hub} className="bg-[#0D261C] text-[#F7F1E5]">
                        {hub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                <div className="sm:text-right">
                  <span className="block text-[11px] text-[#C8D3CD]">
                    {t("planner.estimatedTotal")}
                  </span>
                  <span className="font-display text-2xl font-extrabold text-[#E09F3E] tabular-nums leading-tight">
                    {formatPrice(bundleTotalLkr)}
                  </span>
                  <span className="block text-[11px] text-[#C8D3CD]/80">
                    {t("planner.transferNote")}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleSendBundle}
                  className={`inline-flex items-center justify-center gap-2.5 rounded-full px-5 py-3 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    isRussian
                      ? "bg-[#229ED9] hover:bg-[#1C8BC0] text-white"
                      : "bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C]"
                  }`}
                >
                  {isRussian ? (
                    <TelegramIcon className="w-4 h-4" />
                  ) : (
                    <WhatsAppIcon className="w-4 h-4" />
                  )}
                  <span>
                    {isRussian ? t("planner.sendTelegram") : t("planner.sendWhatsApp")}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* 3. CURATED EXPEDITION CATALOG GRID                                */}
      {/* ================================================================= */}
      <section
        ref={catalogRef}
        aria-label={t("primaryCta")}
        className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-3 pb-12 scroll-mt-24"
      >
        {filteredAdventures.length === 0 ? (
          <div className="rounded-3xl bg-[#FFFDFC] border border-[#D4C4A8] p-10 text-center flex flex-col items-center gap-3">
            <h2 className="font-display text-xl font-bold text-[#0D261C]">
              {t("empty.title")}
            </h2>
            <p className="text-sm text-[#465C50] max-w-md">{t("empty.desc")}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 rounded-full bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5] px-5 py-2.5 text-xs font-bold transition-colors cursor-pointer"
            >
              {t("filters.reset")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAdventures.map((adv) => {
              const inDay = selectedDayIds.includes(adv.id);
              return (
                <article
                  key={adv.id}
                  className="group rounded-[24px] bg-[#FFFDFC] border border-[#D4C4A8]/90 shadow-[0_8px_26px_rgba(13,38,28,0.06)] hover:border-[#0D261C]/45 transition-colors flex flex-col overflow-hidden"
                >
                  {/* Visual Header */}
                  <button
                    type="button"
                    onClick={() => setActiveAdventureId(adv.id)}
                    className="relative aspect-[16/10] w-full bg-[#0D261C] overflow-hidden text-left cursor-pointer"
                  >
                    <Image
                      src={adv.image}
                      alt={adv.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 410px"
                      className={`object-cover ${adv.imagePositionClass} ${adv.imageScaleClass} transition-transform duration-500 ${adv.hoverScaleClass}`}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(13, 38, 28, 0.25) 0%, rgba(13, 38, 28, 0.05) 45%, rgba(13, 38, 28, 0.85) 100%)",
                      }}
                    />

                    {/* Top Pills */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full bg-[#0D261C]/82 backdrop-blur-xs border border-[#EFE6D5]/20 px-3 py-1 text-[11px] font-semibold text-[#F7F1E5]">
                        {adv.region}
                      </span>
                      {adv.featured && (
                        <span className="inline-flex items-center rounded-full bg-[#D4A017] px-2.5 py-1 text-[11px] font-bold text-[#0D261C]">
                          {t("card.featured")}
                        </span>
                      )}
                    </div>

                    {/* Bottom Overlay Tagline */}
                    <div className="absolute bottom-3 inset-x-3.5 flex items-end justify-between gap-2">
                      <span className="text-xs font-medium text-[#EFE6D5]/95">
                        {adv.tagline}
                      </span>
                      <span className="shrink-0 rounded-full bg-[#FFFDFC]/95 px-2.5 py-1 text-[11px] font-bold text-[#0D261C] tabular-nums">
                        {adv.durationLabel}
                      </span>
                    </div>
                  </button>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#465C50] mb-1.5">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#15382A]">
                          <span
                            aria-hidden="true"
                            className={`w-2 h-2 rounded-full ${getDifficultyDotClass(adv.difficulty)}`}
                          />
                          <span>{t(`filters.${adv.difficulty}`)}</span>
                        </span>
                        <span className="tabular-nums">
                          {t("card.minAge", { age: adv.minAge })}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-extrabold text-[#0D261C] leading-snug">
                        <button
                          type="button"
                          onClick={() => setActiveAdventureId(adv.id)}
                          className="text-left hover:text-[#A0762A] transition-colors cursor-pointer"
                        >
                          {adv.title}
                        </button>
                      </h3>
                      <p className="text-xs sm:text-sm text-[#465C50] leading-relaxed mt-1.5 line-clamp-2">
                        {adv.summary}
                      </p>
                    </div>

                    {/* Structured Field Specs */}
                    <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/65 p-3">
                      <div>
                        <span className="block text-[11px] text-[#465C50]">
                          {adv.metricPrimaryLabel}
                        </span>
                        <span className="block text-xs font-bold text-[#0D261C] tabular-nums mt-0.5">
                          {adv.metricPrimaryValue}
                        </span>
                      </div>
                      <div className="border-l border-[#D4C4A8]/70 pl-3">
                        <span className="block text-[11px] text-[#465C50]">
                          {adv.metricSecondaryLabel}
                        </span>
                        <span className="block text-xs font-bold text-[#0D261C] tabular-nums mt-0.5">
                          {adv.metricSecondaryValue}
                        </span>
                      </div>
                    </div>

                    {/* Footer Price + Actions */}
                    <div className="mt-auto pt-3 border-t border-[#EFE6D5] flex flex-col gap-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <span className="font-display text-xl font-extrabold text-[#0D261C] tabular-nums">
                            {formatPrice(adv.pricePerPersonLkr)}
                          </span>
                          <span className="ml-1.5 text-xs text-[#465C50]">
                            {t("card.perPerson")}
                          </span>
                        </div>
                        <span className="text-[11px] font-medium text-[#465C50]">
                          {adv.bestSeason}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveAdventureId(adv.id)}
                          className="rounded-full bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5] px-3.5 py-2.5 text-xs font-bold transition-colors cursor-pointer"
                        >
                          {t("card.viewDossier")}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleInDay(adv.id)}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-bold border transition-colors cursor-pointer ${
                            inDay
                              ? "bg-[#D4A017] border-[#D4A017] text-[#0D261C]"
                              : "bg-[#FFFDFC] hover:bg-[#EFE6D5] border-[#D4C4A8] text-[#0D261C]"
                          }`}
                        >
                          {inDay && <CheckIcon className="w-3.5 h-3.5" />}
                          <span>{inDay ? t("card.addedToDay") : t("card.addToDay")}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* 4. DUAL-TERRAIN EDITORIAL SPOTLIGHT (RIVER VS. HIGHLANDS)         */}
      {/* ================================================================= */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-14">
        <div className="max-w-2xl mb-8">
          <div className="inline-flex items-center gap-2 mb-2.5">
            <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#A0762A]">
              {t("dualSpotlight.eyebrow")}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0D261C] leading-tight">
            {t("dualSpotlight.heading")}
          </h2>
          <p className="text-sm sm:text-base text-[#465C50] mt-2.5 leading-relaxed text-pretty">
            {t("dualSpotlight.subtitle")}
          </p>
        </div>

        <div className="flex flex-col gap-6">
          {/* Panel 1: Kelani River White-Water */}
          <div className="rounded-[28px] bg-[#FFFDFC] border border-[#D4C4A8]/90 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_12px_36px_rgba(13,38,28,0.06)]">
            <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[340px] bg-[#0D261C] overflow-hidden">
              <Image
                src="/imgs/white-water-rafting-in-kitulgala.jpg"
                alt="Rafters paddling through white-water rapids on Sri Lanka's Kelani River in Kitulgala"
                fill
                sizes="(max-width: 1024px) 100vw, 640px"
                className="object-cover object-center scale-[1.16]"
              />
            </div>
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-center gap-4">
              <span className="text-xs font-semibold text-[#A0762A] tabular-nums">
                {t("dualSpotlight.waterTag")}
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D261C] leading-tight">
                {t("dualSpotlight.waterTitle")}
              </h3>
              <p className="text-sm sm:text-[15px] text-[#465C50] leading-relaxed">
                {t("dualSpotlight.waterBody")}
              </p>
              <ul className="flex flex-col gap-2.5 pt-1">
                {[
                  t("dualSpotlight.waterPoint1"),
                  t("dualSpotlight.waterPoint2"),
                  t("dualSpotlight.waterPoint3"),
                ].map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm text-[#15382A]"
                  >
                    <CheckIcon className="w-4 h-4 text-[#A0762A] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => jumpToCategory("water")}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5] px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  <span>{t("dualSpotlight.waterCta")}</span>
                  <ArrowRightIcon className="w-4 h-4 text-[#E09F3E] transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Panel 2: Highland Waterfalls & Ridge Hiking (Mirrored) */}
          <div className="rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#0D261C]/15 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_16px_42px_rgba(13,38,28,0.14)]">
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-center gap-4 order-2 lg:order-1">
              <span className="text-xs font-semibold text-[#E09F3E] tabular-nums">
                {t("dualSpotlight.hikingTag")}
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#F7F1E5] leading-tight">
                {t("dualSpotlight.hikingTitle")}
              </h3>
              <p className="text-sm sm:text-[15px] text-[#C8D3CD] leading-relaxed">
                {t("dualSpotlight.hikingBody")}
              </p>
              <ul className="flex flex-col gap-2.5 pt-1">
                {[
                  t("dualSpotlight.hikingPoint1"),
                  t("dualSpotlight.hikingPoint2"),
                  t("dualSpotlight.hikingPoint3"),
                ].map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm text-[#EFE6D5]"
                  >
                    <CheckIcon className="w-4 h-4 text-[#E09F3E] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => jumpToCategory("hiking")}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  <span>{t("dualSpotlight.hikingCta")}</span>
                  <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[340px] bg-[#15382A] overflow-hidden order-1 lg:order-2">
              <Image
                src="/imgs/hiking.jpg"
                alt="Hiker standing before a misty Sri Lankan waterfall surrounded by highland cliffs and lush forest"
                fill
                sizes="(max-width: 1024px) 100vw, 640px"
                className="object-cover object-[35%_45%]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. REGIONAL SEASONALITY & FIELD CONDITIONS MATRIX                 */}
      {/* ================================================================= */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12">
        <div className="rounded-[28px] bg-[#FFFDFC] border border-[#D4C4A8]/90 p-6 sm:p-8 shadow-[0_10px_30px_rgba(13,38,28,0.05)]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#A0762A]">
                  {t("seasonGuide.eyebrow")}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D261C] leading-tight">
                {t("seasonGuide.heading")}
              </h2>
              <p className="text-sm text-[#465C50] mt-2 leading-relaxed">
                {t("seasonGuide.subtitle")}
              </p>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#465C50]">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#0D261C]" aria-hidden="true" />
                <span>{t("seasonGuide.legendPrime")}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#7CA692]" aria-hidden="true" />
                <span>{t("seasonGuide.legendGood")}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#E8DFCF]" aria-hidden="true" />
                <span>{t("seasonGuide.legendCaution")}</span>
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#D4C4A8] text-xs font-semibold text-[#465C50]">
                  <th className="py-3 pr-4 w-[240px]">{t("seasonGuide.regionCol")}</th>
                  <th className="py-3 pr-4 w-[170px]">{t("seasonGuide.windowCol")}</th>
                  {MONTH_LABELS.map((month) => (
                    <th key={month} className="py-3 px-1 text-center font-medium">
                      {month}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE6D5]">
                {adventureSeasons.map((row) => (
                  <tr key={row.id} className="align-middle">
                    <td className="py-4 pr-4">
                      <span className="block text-sm font-bold text-[#0D261C]">
                        {row.region}
                      </span>
                      <span className="block text-xs text-[#465C50] mt-0.5">
                        {row.terrain}
                      </span>
                    </td>
                    <td className="py-4 pr-4">
                      <span className="text-xs font-semibold text-[#15382A] tabular-nums">
                        {row.bestWindow}
                      </span>
                    </td>
                    {row.months.map((rating, idx) => {
                      const bgClass =
                        rating === 2
                          ? "bg-[#0D261C]"
                          : rating === 1
                            ? "bg-[#7CA692]"
                            : "bg-[#E8DFCF]";
                      const title =
                        rating === 2
                          ? t("seasonGuide.legendPrime")
                          : rating === 1
                            ? t("seasonGuide.legendGood")
                            : t("seasonGuide.legendCaution");
                      return (
                        <td key={`${row.id}-${MONTH_LABELS[idx]}`} className="py-4 px-1">
                          <div
                            title={`${row.region} · ${MONTH_LABELS[idx]}: ${title}`}
                            className={`h-6 rounded-md ${bgClass}`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. SAFETY STANDARDS, GEAR & TRANSFER PROMISE                      */}
      {/* ================================================================= */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="max-w-xl mb-7">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#A0762A]">
              {t("safety.eyebrow")}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D261C] leading-tight">
            {t("safety.heading")}
          </h2>
          <p className="text-sm text-[#465C50] mt-2 leading-relaxed">
            {t("safety.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {safetyPillars.map((pillar) => (
            <div
              key={pillar.id}
              className="rounded-2xl bg-[#FFFDFC] border border-[#D4C4A8]/85 p-5 flex flex-col gap-3"
            >
              <span className="w-10 h-10 rounded-xl bg-[#F7F1E5] border border-[#D4C4A8]/70 flex items-center justify-center">
                {pillar.icon}
              </span>
              <h3 className="font-display text-base font-bold text-[#0D261C] leading-snug">
                {pillar.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#465C50] leading-relaxed">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. FAQ ACCORDION + BOTTOM BESPOKE CTA                             */}
      {/* ================================================================= */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-6 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#A0762A]">
              {t("faq.eyebrow")}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D261C] leading-tight">
            {t("faq.heading")}
          </h2>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-3">
          {faqItems.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-[#FFFDFC] border border-[#D4C4A8]/85 overflow-hidden"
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
                  <div className="px-5 pb-4 text-xs sm:text-sm text-[#465C50] leading-relaxed border-t border-[#EFE6D5] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Bespoke Adventure CTA */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-6">
        <div className="relative overflow-hidden rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/12 p-7 sm:p-10 lg:p-12 shadow-[0_20px_50px_rgba(13,38,28,0.16)] flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl flex flex-col gap-3">
            <span className="text-xs font-semibold text-[#E09F3E]">
              {t("bottomCta.eyebrow")}
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-[#F7F1E5]">
              {t("bottomCta.heading")}
            </h2>
            <p className="text-sm sm:text-base text-[#C8D3CD] leading-relaxed">
              {t("bottomCta.subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/build-your-trip?preset=misty-ella"
              className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-xs sm:text-sm font-bold shadow-md transition-colors whitespace-nowrap"
            >
              <span>{t("bottomCta.primary")}</span>
              <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
                <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </Link>

            <button
              type="button"
              onClick={handleDeskInquiry}
              className="inline-flex items-center gap-2 rounded-full bg-[#15382A] hover:bg-[#1B4635] border border-[#EFE6D5]/20 px-5 py-3 text-xs sm:text-sm font-semibold text-[#F7F1E5] transition-colors whitespace-nowrap cursor-pointer"
            >
              {isRussian ? (
                <TelegramIcon className="w-4 h-4 text-[#229ED9]" />
              ) : (
                <WhatsAppIcon className="w-4 h-4 text-[#4ADE80]" />
              )}
              <span>{t("bottomCta.secondary")}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Slide-Over Dossier Drawer */}
      <AdventureDetailDrawer
        adventure={activeAdventure}
        isSelectedInDay={
          activeAdventure ? selectedDayIds.includes(activeAdventure.id) : false
        }
        travelers={travelers}
        onTravelersChange={setTravelers}
        formatPrice={formatPrice}
        onClose={() => setActiveAdventureId(null)}
        onToggleInDay={toggleInDay}
        onBookSingle={handleBookSingle}
      />
    </main>
  );
}
