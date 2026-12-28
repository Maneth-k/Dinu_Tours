"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useCatalog } from "@/context/CatalogContext";
import {
  MAP_CATEGORIES,
  REGION_GROUPS,
  type MapCategoryId,
  type RegionGroupId,
} from "@/data/destinations";
import type { TravelPackage } from "@/data/packages";
import { DestinationInspectorPanel } from "@/components/map/DestinationInspectorPanel";
import type { BasemapId } from "@/components/map/SriLankaLeafletMap";
import { CompassIcon, StarIcon } from "@/components/ui/Icons";

const SriLankaLeafletMap = dynamic(
  () =>
    import("@/components/map/SriLankaLeafletMap").then(
      (mod) => mod.SriLankaLeafletMap
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[340px] rounded-[24px] border border-[#D4C4A8]/80 bg-[#0D261C] text-[#F7F1E5] flex flex-col items-center justify-center gap-3 p-6">
        <span className="w-10 h-10 rounded-full border-2 border-[#D4A017]/30 border-t-[#D4A017] animate-spin" />
        <span className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#E09F3E]">
          Loading Sri Lanka Map...
        </span>
      </div>
    ),
  }
);

export interface IslandExplorerMapProps {
  /** "page" for dedicated /map route; "embedded" when dropped into Home, /packages, etc. */
  variant?: "page" | "embedded";
  /** Optional initial pinned destination ID (e.g. from ?stop=ella) */
  initialStopId?: string;
  /** Optional initial category filter */
  initialCategory?: MapCategoryId | "all";
  /** Optional section header display */
  showHeader?: boolean;
  /** Optional extra container classes */
  className?: string;
}

export function IslandExplorerMap({
  variant = "page",
  initialStopId,
  initialCategory = "all",
  showHeader = true,
  className = "",
}: IslandExplorerMapProps) {
  const t = useTranslations("islandMap");
  const { destinations, packages } = useCatalog();
  const mapAnchorRef = useRef<HTMLDivElement | null>(null);

  const defaultStopId =
    initialStopId && destinations.some((d) => d.id === initialStopId)
      ? initialStopId
      : "trincomalee";

  const [selectedId, setSelectedId] = useState<string>(defaultStopId);
  const [basemap, setBasemap] = useState<BasemapId>("satellite");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<RegionGroupId | "all">("all");
  const [selectedCategory, setSelectedCategory] = useState<MapCategoryId | "all">(
    initialCategory
  );
  const [specialOnly, setSpecialOnly] = useState(false);

  const [pinnedRoutePackageId, setPinnedRoutePackageId] = useState<string | null>(null);
  const [hoveredRoutePackageId, setHoveredRoutePackageId] = useState<string | null>(null);
  const [routeFitVersion, setRouteFitVersion] = useState(0);
  const [flyVersion, setFlyVersion] = useState(0);
  const [mobileTab, setMobileTab] = useState<"spotlight" | "list">("spotlight");

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return destinations.filter((dest) => {
      if (selectedRegion !== "all" && dest.regionGroup !== selectedRegion) return false;
      if (selectedCategory !== "all" && dest.category !== selectedCategory) return false;
      if (specialOnly && !dest.hasSpecialOffer) return false;
      if (!q) return true;

      const localizedName = t(`destinations.${dest.id}.name`).toLowerCase();
      const localizedTagline = t(`destinations.${dest.id}.tagline`).toLowerCase();
      const localizedDesc = t(`destinations.${dest.id}.description`).toLowerCase();
      const hay = [
        dest.name,
        dest.landmark,
        dest.region,
        localizedName,
        localizedTagline,
        localizedDesc,
        ...dest.keywords,
      ]
        .join(" ")
        .toLowerCase();

      return hay.includes(q);
    });
  }, [destinations, searchQuery, selectedRegion, selectedCategory, specialOnly, t]);

  const selectedDestination = useMemo(() => {
    return (
      destinations.find((d) => d.id === selectedId) ??
      filteredDestinations[0] ??
      destinations[0]
    );
  }, [destinations, selectedId, filteredDestinations]);

  const activeRoutePackage = useMemo(() => {
    const activeId = pinnedRoutePackageId ?? hoveredRoutePackageId;
    if (!activeId) return null;
    return packages.find((p) => p.id === activeId) ?? null;
  }, [packages, pinnedRoutePackageId, hoveredRoutePackageId]);

  const scrollMapIntoViewOnMobile = useCallback(() => {
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    mapAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleSelectDestination = useCallback(
    (id: string, source: "list" | "pin" = "pin") => {
      setSelectedId(id);
      setFlyVersion((v) => v + 1);
      setMobileTab("spotlight");
      if (source === "list") {
        scrollMapIntoViewOnMobile();
      }
    },
    [scrollMapIntoViewOnMobile]
  );

  const handleToggleCategoryFromMap = useCallback((cat: MapCategoryId) => {
    setSelectedCategory((prev) => (prev === cat ? "all" : cat));
  }, []);

  const handleTogglePackageRoute = useCallback(
    (pkg: TravelPackage) => {
      setPinnedRoutePackageId((prev) => {
        if (prev === pkg.id) return null;
        setRouteFitVersion((v) => v + 1);
        scrollMapIntoViewOnMobile();
        return pkg.id;
      });
    },
    [scrollMapIntoViewOnMobile]
  );

  const handleResetFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedRegion("all");
    setSelectedCategory("all");
    setSpecialOnly(false);
  }, []);

  const mapLabels = useMemo(() => {
    const destinationNames: Record<string, string> = {};
    for (const d of destinations) {
      destinationNames[d.id] = t(`destinations.${d.id}.name`);
    }
    return {
      vibrant: t("basemaps.vibrant"),
      vibrantShort: t("basemaps.vibrantShort"),
      satellite: t("basemaps.satellite"),
      satelliteShort: t("basemaps.satelliteShort"),
      topo: t("basemaps.topo"),
      topoShort: t("basemaps.topoShort"),
      resetIsland: t("controls.resetIsland"),
      fitVisible: t("controls.fitVisible"),
      zoomIn: t("controls.zoomIn"),
      zoomOut: t("controls.zoomOut"),
      specialDeal: t("specialDealLegend"),
      showingRoute: t("showingRoute"),
      clearRoute: t("clearRoute"),
      categories: {
        heritage: t("categories.heritage"),
        wildlife: t("categories.wildlife"),
        beaches: t("categories.beaches"),
        highlands: t("categories.highlands"),
        city: t("categories.city"),
      },
      destinationNames,
    };
  }, [destinations, t]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedRegion !== "all" ||
    selectedCategory !== "all" ||
    specialOnly;

  return (
    <section
      aria-labelledby={showHeader ? "island-explorer-heading" : undefined}
      className={`w-full max-w-[1340px] mx-auto px-3.5 sm:px-5 md:px-6 ${
        variant === "page" ? "pt-6 pb-24 lg:py-8" : "py-10 md:py-16"
      } ${className}`}
    >
      {/* Editorial Section Header */}
      {showHeader && (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5 lg:mb-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 mb-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#D4A017] text-[#0D261C] text-[10.5px] font-extrabold uppercase tracking-[0.16em]">
                <CompassIcon className="w-3.5 h-3.5" />
                <span>{t("badge")}</span>
              </span>
              <span className="text-[11px] font-semibold text-[#465C50]">
                {t("pinsSummary", { count: destinations.length })}
              </span>
            </div>

            {variant === "page" ? (
              <h1
                id="island-explorer-heading"
                className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0D261C] leading-[1.08]"
              >
                {t("headingLead")}{" "}
                <span className="text-[#C79940]">{t("headingAccent")}</span>
              </h1>
            ) : (
              <h2
                id="island-explorer-heading"
                className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0D261C] leading-[1.08]"
              >
                {t("headingLead")}{" "}
                <span className="text-[#C79940]">{t("headingAccent")}</span>
              </h2>
            )}

            <p className="text-xs sm:text-sm md:text-base text-[#465C50] mt-2 leading-relaxed text-pretty">
              {t("subtitle")}
            </p>
          </div>
        </div>
      )}

      {/* MOBILE-ONLY (< lg): Compact Top Search + Horizontally Scrollable Category/Deal Filter Strip */}
      <div className="lg:hidden flex flex-col gap-2.5 mb-3.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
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
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
              className="w-full rounded-full border border-[#D4C4A8] bg-[#FFFDFC] pl-9 pr-3.5 py-2 text-xs text-[#0D261C] placeholder:text-[#465C50]/65 focus:outline-none focus:border-[#0D261C]"
            />
          </div>

          <select
            aria-label={t("allRegions")}
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value as RegionGroupId | "all")}
            className="rounded-full border border-[#D4C4A8] bg-[#FFFDFC] px-3 py-2 text-xs font-semibold text-[#0D261C] focus:outline-none focus:border-[#0D261C] max-w-[132px] truncate"
          >
            <option value="all">{t("allRegionsShort")}</option>
            {REGION_GROUPS.map((reg) => (
              <option key={reg} value={reg}>
                {t(`regions.${reg}`)}
              </option>
            ))}
          </select>
        </div>

        {/* Horizontal Filter Chips (Replaces floating map legend on mobile to keep South Coast unobstructed) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold border transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#0D261C] text-[#F7F1E5] border-[#0D261C]"
                : "bg-[#FFFDFC] text-[#15382A] border-[#D4C4A8]"
            }`}
          >
            {t("allChip")}
          </button>

          <button
            type="button"
            onClick={() => setSpecialOnly((prev) => !prev)}
            aria-pressed={specialOnly}
            className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold border transition-colors cursor-pointer ${
              specialOnly
                ? "bg-[#D4A017] text-[#0D261C] border-[#D4A017]"
                : "bg-[#FFFDFC] text-[#7A540E] border-[#D4A017]/60"
            }`}
          >
            <StarIcon className="w-3 h-3" />
            <span>{t("specialDealShort")}</span>
          </button>

          {MAP_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleToggleCategoryFromMap(cat.id)}
                aria-pressed={active}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0D261C] text-[#F7F1E5] border-[#0D261C]"
                    : "bg-[#FFFDFC] text-[#15382A] border-[#D4C4A8]"
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color }}
                  aria-hidden="true"
                />
                <span>{t(`categories.${cat.id}`)}</span>
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold text-[#A0762A] underline underline-offset-2 cursor-pointer"
            >
              {t("resetShort")}
            </button>
          )}
        </div>
      </div>

      {/* MAIN SPLIT WORKSPACE (Desktop: 7/5 Grid | Mobile: Map on Top + Tabbed Inspector Below) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
        {/* LEFT: Interactive Leaflet Map Canvas */}
        <div
          ref={mapAnchorRef}
          className="lg:col-span-7 xl:col-span-7 h-[50dvh] min-h-[340px] max-h-[460px] lg:h-[780px] lg:max-h-none scroll-mt-24"
        >
          <SriLankaLeafletMap
            destinations={filteredDestinations}
            allDestinations={destinations}
            selectedId={selectedDestination.id}
            onSelectDestination={(id) => handleSelectDestination(id, "pin")}
            basemap={basemap}
            onChangeBasemap={setBasemap}
            activeCategory={selectedCategory}
            onToggleCategory={handleToggleCategoryFromMap}
            activeRouteStops={activeRoutePackage?.stops ?? null}
            activeRouteTitle={activeRoutePackage?.title ?? null}
            onClearRoute={() => {
              setPinnedRoutePackageId(null);
              setHoveredRoutePackageId(null);
            }}
            routeFitVersion={routeFitVersion}
            flyVersion={flyVersion}
            allowScrollZoom={variant === "page"}
            labels={mapLabels}
          />
        </div>

        {/* RIGHT: Destination Spotlight, Special Packages & Directory */}
        <div className="lg:col-span-5 xl:col-span-5">
          <DestinationInspectorPanel
            selectedDestination={selectedDestination}
            filteredDestinations={filteredDestinations}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedRegion={selectedRegion}
            onRegionChange={setSelectedRegion}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            specialOnly={specialOnly}
            onToggleSpecialOnly={() => setSpecialOnly((prev) => !prev)}
            onResetFilters={handleResetFilters}
            onSelectDestination={handleSelectDestination}
            activeRoutePackageId={pinnedRoutePackageId}
            onTogglePackageRoute={handleTogglePackageRoute}
            onHoverPackageRoute={setHoveredRoutePackageId}
            mobileTab={mobileTab}
            onMobileTabChange={setMobileTab}
          />
        </div>
      </div>
    </section>
  );
}
