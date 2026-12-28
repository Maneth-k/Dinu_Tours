"use client";

import React from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useAppState } from "@/context/AppStateContext";
import { useCatalog } from "@/context/CatalogContext";
import {
  MAP_CATEGORIES,
  MAP_CATEGORY_BY_ID,
  REGION_GROUPS,
  type DestinationStop,
  type MapCategoryId,
  type RegionGroupId,
} from "@/data/destinations";
import type { TravelPackage } from "@/data/packages";
import {
  ArrowRightIcon,
  StarIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

export interface DestinationInspectorPanelProps {
  selectedDestination: DestinationStop;
  filteredDestinations: DestinationStop[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedRegion: RegionGroupId | "all";
  onRegionChange: (region: RegionGroupId | "all") => void;
  selectedCategory: MapCategoryId | "all";
  onCategoryChange: (cat: MapCategoryId | "all") => void;
  specialOnly: boolean;
  onToggleSpecialOnly: () => void;
  onResetFilters: () => void;
  onSelectDestination: (id: string, source: "list" | "pin") => void;
  activeRoutePackageId: string | null;
  onTogglePackageRoute: (pkg: TravelPackage) => void;
  onHoverPackageRoute: (pkgId: string | null) => void;
  mobileTab: "spotlight" | "list";
  onMobileTabChange: (tab: "spotlight" | "list") => void;
}

export function DestinationInspectorPanel({
  selectedDestination,
  filteredDestinations,
  searchQuery,
  onSearchChange,
  selectedRegion,
  onRegionChange,
  selectedCategory,
  onCategoryChange,
  specialOnly,
  onToggleSpecialOnly,
  onResetFilters,
  onSelectDestination,
  activeRoutePackageId,
  onTogglePackageRoute,
  onHoverPackageRoute,
  mobileTab,
  onMobileTabChange,
}: DestinationInspectorPanelProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("islandMap");
  const { formatPrice, openConversionModal, currency } = useAppState();
  const { destinations, getPackagesForDestination } = useCatalog();

  const isRussian = locale === "ru";
  const categoryMeta = MAP_CATEGORY_BY_ID[selectedDestination.category];
  const linkedPackages = getPackagesForDestination(selectedDestination.id);

  const destName = t(`destinations.${selectedDestination.id}.name`);
  const destTagline = t(`destinations.${selectedDestination.id}.tagline`);
  const destDesc = t(`destinations.${selectedDestination.id}.description`);
  const destHighlights = [
    t(`destinations.${selectedDestination.id}.h1`),
    t(`destinations.${selectedDestination.id}.h2`),
    t(`destinations.${selectedDestination.id}.h3`),
    t(`destinations.${selectedDestination.id}.h4`),
  ];

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedRegion !== "all" ||
    selectedCategory !== "all" ||
    specialOnly;

  const handleInquireDestination = (pkg?: TravelPackage) => {
    const channel = isRussian ? "telegram" : "whatsapp";
    const pkgLabel = pkg
      ? `${pkg.title} (${formatPrice(pkg.startingLkr)})`
      : linkedPackages[0]
        ? `${linkedPackages[0].title} (${formatPrice(linkedPackages[0].startingLkr)})`
        : t("customItinerary");

    openConversionModal({
      channel,
      title: t("inquireModalTitle", { destination: destName }),
      lines: [
        { label: t("modalDestination"), value: destName },
        { label: t("modalRegion"), value: t(`regions.${selectedDestination.regionGroup}`) },
        { label: t("modalBestSeason"), value: selectedDestination.bestSeason },
        { label: t("modalPackage"), value: `${pkgLabel} · ${currency}` },
      ],
      messagePreview: t("inquireModalMessage", {
        destination: destName,
        packageName: pkgLabel,
      }),
    });
  };

  const renderSpotlightCard = () => (
    <article className="rounded-[22px] border border-[#D4C4A8]/80 bg-[#FFFDFC] overflow-hidden shadow-[0_12px_32px_rgba(13,38,28,0.08)] flex flex-col">
      {/* Photo Hero Banner */}
      <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[#0D261C]">
        <Image
          src={selectedDestination.image}
          alt={destName}
          fill
          sizes="(max-width: 1024px) 100vw, 440px"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(13, 38, 28, 0.34) 0%, rgba(13, 38, 28, 0.14) 38%, rgba(13, 38, 28, 0.90) 100%)",
          }}
        />

        {/* Top Badges Row */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="inline-flex items-center rounded-full bg-[#FFFDFC]/95 backdrop-blur-sm px-2.5 py-1 text-[11px] font-bold text-[#0D261C] shadow-xs truncate max-w-[175px]">
              {destTagline}
            </span>
            <span
              className="inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-xs"
              style={{ backgroundColor: categoryMeta.color }}
            >
              {t(`categories.${selectedDestination.category}`)}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-[#0D261C]/80 backdrop-blur-md border border-[#EFE6D5]/20 px-2.5 py-1 text-[10px] font-semibold text-[#EFE6D5] shrink-0">
            {selectedDestination.bestSeason}
          </span>
        </div>

        {/* Bottom Title Overlay */}
        <div className="absolute bottom-3 inset-x-3.5 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#E09F3E]">
              {t(`regions.${selectedDestination.regionGroup}`)}
            </span>
            <h2 className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#F7F1E5] leading-tight truncate">
              {destName.toUpperCase()}
            </h2>
          </div>

          {selectedDestination.hasSpecialOffer && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#D4A017] text-[#0D261C] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider shadow-sm shrink-0">
              <StarIcon className="w-3 h-3" />
              <span>{t("specialDealBadge")}</span>
            </span>
          )}
        </div>
      </div>

      {/* Body Content */}
      <div className="p-4 sm:p-5 flex flex-col gap-4">
        <p className="text-xs sm:text-[13.5px] text-[#354B40] leading-relaxed text-pretty">
          {destDesc}
        </p>

        {/* Highlights & Key Experiences */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A0762A]">
            {t("highlightsHeading")}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {destHighlights.map((item) => (
              <span
                key={item}
                className="rounded-lg border border-[#D4C4A8]/75 bg-[#F7F1E5]/55 px-2.5 py-1 text-[11px] font-semibold text-[#15382A]"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Special Packages & Tours Passing Through This Pin */}
        <div className="flex flex-col gap-2.5 pt-1 border-t border-[#D4C4A8]/55">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#0D261C]">
              {t("packagesHereHeading", { count: linkedPackages.length })}
            </span>
            <span className="text-[10px] font-medium text-[#465C50]">
              {t("routePreviewHint")}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {linkedPackages.slice(0, 3).map((pkg) => {
              const isRouteActive = activeRoutePackageId === pkg.id;
              const routeLabels = pkg.stops
                .map((id) => {
                  const found = destinations.find((d) => d.id === id);
                  return found ? t(`destinations.${found.id}.name`) : id;
                })
                .join(" → ");

              return (
                <div
                  key={pkg.id}
                  onMouseEnter={() => onHoverPackageRoute(pkg.id)}
                  onMouseLeave={() => onHoverPackageRoute(null)}
                  className={`rounded-xl border p-3 transition-all ${
                    isRouteActive
                      ? "border-[#D4A017] bg-[#F7F1E5]/90 shadow-xs"
                      : "border-[#D4C4A8]/70 bg-white hover:border-[#0D261C]/45"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        {pkg.isSpecialOffer && pkg.specialBadgeKey && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#D4A017]/20 border border-[#D4A017]/50 text-[#7A540E] px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider">
                            <StarIcon className="w-2.5 h-2.5 text-[#D4A017]" />
                            {t(`specialBadges.${pkg.specialBadgeKey}`)}
                          </span>
                        )}
                        <span className="text-[10px] font-semibold text-[#465C50]">
                          {pkg.durationLabel}
                        </span>
                      </div>
                      <h3 className="font-display text-xs sm:text-[13px] font-bold text-[#0D261C] leading-snug">
                        {pkg.title}
                      </h3>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="block text-[9.5px] uppercase tracking-wider text-[#465C50]">
                        {t("fromPrice")}
                      </span>
                      <span className="font-display text-xs sm:text-sm font-extrabold text-[#0D261C] tabular-nums whitespace-nowrap">
                        {formatPrice(pkg.startingLkr)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-1.5 text-[11px] text-[#465C50] truncate">
                    {routeLabels}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onTogglePackageRoute(pkg)}
                      aria-pressed={isRouteActive}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-colors cursor-pointer ${
                        isRouteActive
                          ? "bg-[#0D261C] text-[#E09F3E] border-[#0D261C]"
                          : "bg-[#FFFDFC] text-[#15382A] border-[#D4C4A8] hover:border-[#0D261C]"
                      }`}
                    >
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="5" cy="18" r="2.5" />
                        <circle cx="19" cy="6" r="2.5" />
                        <path d="M7.5 18h4a4 4 0 0 0 0-8h-1a4 4 0 0 1 0-8h6" />
                      </svg>
                      <span>{isRouteActive ? t("hideRoute") : t("showRoute")}</span>
                    </button>

                    <Link
                      href={`/build-your-trip?package=${pkg.id}`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0D261C] hover:text-[#A0762A] transition-colors"
                    >
                      <span>{t("customizePackage")}</span>
                      <ArrowRightIcon className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Primary Action CTAs */}
        <div className="flex flex-col gap-2 pt-1">
          <Link
            href={`/build-your-trip?stop=${selectedDestination.id}`}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5] text-xs sm:text-sm font-bold py-3 px-4 shadow-md transition-colors"
          >
            <span>{t("buildTripHere", { destination: destName })}</span>
            <ArrowRightIcon className="w-4 h-4 text-[#E09F3E]" />
          </Link>

          <button
            type="button"
            onClick={() => handleInquireDestination()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-xs sm:text-sm font-bold py-3 px-4 shadow-sm transition-colors cursor-pointer"
          >
            {isRussian ? (
              <TelegramIcon className="w-4 h-4" />
            ) : (
              <WhatsAppIcon className="w-4 h-4" />
            )}
            <span>{t("inquireDestination", { destination: destName })}</span>
          </button>
        </div>
      </div>
    </article>
  );

  const renderDirectoryList = () => (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#465C50]">
          {t("destinationsCount", { count: filteredDestinations.length })}
        </span>
        <span className="text-[11px] font-semibold text-[#A0762A]">
          {t("tapToFly")}
        </span>
      </div>

      {filteredDestinations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4C4A8] bg-[#FFFDFC] p-5 text-center flex flex-col items-center gap-2.5">
          <p className="text-xs font-medium text-[#354B40]">{t("noMatches")}</p>
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded-full bg-[#0D261C] text-[#F7F1E5] px-4 py-1.5 text-xs font-semibold cursor-pointer"
          >
            {t("resetFilters")}
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-1.5 lg:max-h-[250px] lg:overflow-y-auto lg:pr-1">
          {filteredDestinations.map((dest) => {
            const isSelected = dest.id === selectedDestination.id;
            const cat = MAP_CATEGORY_BY_ID[dest.category];
            const pkgCount = getPackagesForDestination(dest.id).length;
            const labelName = t(`destinations.${dest.id}.name`);

            return (
              <li key={dest.id}>
                <button
                  type="button"
                  onClick={() => onSelectDestination(dest.id, "list")}
                  aria-current={isSelected ? "true" : undefined}
                  className={`w-full min-h-[48px] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#0D261C] text-[#F7F1E5] border-[#0D261C] shadow-sm"
                      : "bg-[#FFFDFC] text-[#0D261C] border-[#D4C4A8]/65 hover:border-[#0D261C]/50 hover:bg-[#F7F1E5]/50"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                      aria-hidden="true"
                    />
                    <span className="font-display text-xs sm:text-sm font-bold truncate">
                      {labelName}
                    </span>
                    {dest.hasSpecialOffer && (
                      <StarIcon
                        className={`w-3 h-3 shrink-0 ${
                          isSelected ? "text-[#E09F3E]" : "text-[#D4A017]"
                        }`}
                      />
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-[10px] font-semibold tabular-nums ${
                        isSelected ? "text-[#E09F3E]" : "text-[#A0762A]"
                      }`}
                    >
                      {t("pkgShortCount", { count: pkgCount })}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold border ${
                        isSelected
                          ? "bg-[#15382A] text-[#EFE6D5] border-[#EFE6D5]/20"
                          : "bg-white text-[#465C50] border-[#D4C4A8]/70"
                      }`}
                    >
                      {t(`regions.${dest.regionGroup}`)}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  return (
    <aside className="rounded-[24px] border border-[#D4C4A8]/80 bg-[#FBF8F2] p-4 sm:p-5 shadow-[0_18px_46px_rgba(13,38,28,0.08)] flex flex-col gap-4">
      {/* DESKTOP (lg+): Search + Region & Category Dropdowns */}
      <div className="hidden lg:flex flex-col gap-2.5">
        <div className="relative">
          <svg
            className="w-4 h-4 text-[#465C50] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="w-full rounded-xl border border-[#D4C4A8] bg-[#FFFDFC] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[#0D261C] placeholder:text-[#465C50]/60 focus:outline-none focus:border-[#0D261C] focus:ring-2 focus:ring-[#D4A017]/25 transition-all"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label={t("allRegions")}
            value={selectedRegion}
            onChange={(e) => onRegionChange(e.target.value as RegionGroupId | "all")}
            className="rounded-xl border border-[#D4C4A8] bg-[#FFFDFC] px-3 py-2 text-xs font-semibold text-[#0D261C] focus:outline-none focus:border-[#0D261C] cursor-pointer"
          >
            <option value="all">{t("allRegions")}</option>
            {REGION_GROUPS.map((reg) => (
              <option key={reg} value={reg}>
                {t(`regions.${reg}`)}
              </option>
            ))}
          </select>

          <select
            aria-label={t("allCategories")}
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value as MapCategoryId | "all")}
            className="rounded-xl border border-[#D4C4A8] bg-[#FFFDFC] px-3 py-2 text-xs font-semibold text-[#0D261C] focus:outline-none focus:border-[#0D261C] cursor-pointer"
          >
            <option value="all">{t("allCategories")}</option>
            {MAP_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {t(`categories.${cat.id}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleSpecialOnly}
            aria-pressed={specialOnly}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold border transition-colors cursor-pointer ${
              specialOnly
                ? "bg-[#D4A017] text-[#0D261C] border-[#D4A017]"
                : "bg-[#FFFDFC] text-[#15382A] border-[#D4C4A8] hover:border-[#0D261C]"
            }`}
          >
            <StarIcon className="w-3 h-3" />
            <span>{t("specialDealsOnly")}</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-[11px] font-semibold text-[#A0762A] hover:text-[#0D261C] underline underline-offset-4 cursor-pointer"
            >
              {t("resetFilters")}
            </button>
          )}
        </div>
      </div>

      {/* MOBILE & TABLET (< lg): 2-Tab Segmented Switcher ("Selected Spot" | "All 12 Stops") */}
      <div
        role="tablist"
        aria-label={t("mobileTabsAria")}
        className="lg:hidden grid grid-cols-2 rounded-full bg-[#EFE6D5] p-1 border border-[#D4C4A8]/80"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "spotlight"}
          onClick={() => onMobileTabChange("spotlight")}
          className={`rounded-full py-2 px-3 text-xs font-bold transition-all cursor-pointer truncate ${
            mobileTab === "spotlight"
              ? "bg-[#0D261C] text-[#F7F1E5] shadow-xs"
              : "text-[#15382A]"
          }`}
        >
          {t("mobileTabSpotlight", { destination: destName })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "list"}
          onClick={() => onMobileTabChange("list")}
          className={`rounded-full py-2 px-3 text-xs font-bold transition-all cursor-pointer truncate ${
            mobileTab === "list"
              ? "bg-[#0D261C] text-[#F7F1E5] shadow-xs"
              : "text-[#15382A]"
          }`}
        >
          {t("mobileTabAllStops", { count: filteredDestinations.length })}
        </button>
      </div>

      {/* DESKTOP: Show Spotlight + Directory together */}
      <div className="hidden lg:flex flex-col gap-4">
        {renderSpotlightCard()}
        {renderDirectoryList()}
      </div>

      {/* MOBILE: Show Active Tab */}
      <div className="lg:hidden">
        {mobileTab === "spotlight" ? renderSpotlightCard() : renderDirectoryList()}
      </div>
    </aside>
  );
}
