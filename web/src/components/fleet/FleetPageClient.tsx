"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { CurrencyCode, FleetCategoryId } from "@/data/destinations";
import { FLEET_VEHICLES } from "@/data/fleet";
import { useAppState } from "@/context/AppStateContext";
import { useCatalog } from "@/context/CatalogContext";
import { FleetSvg } from "@/components/fleet/FleetSvg";
import {
  FleetModelStage,
  type FleetModelStageCopy,
} from "@/components/fleet/FleetModelStage";
import type { Hotspot3DItem } from "@/components/fleet/Hotspots3D";
import {
  ArrowRightIcon,
  CheckIcon,
  Rotate3dIcon,
  SlidersIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

const CATEGORIES: FleetCategoryId[] = ["scooter", "tuk", "car", "kdh", "bus"];
const CURRENCIES: CurrencyCode[] = ["USD", "EUR", "LKR"];

export function FleetPageClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("fleet");
  const tPage = useTranslations("fleetPage");
  const searchParams = useSearchParams();
  const stageSectionRef = useRef<HTMLElement | null>(null);

  const requested = searchParams.get("vehicle") as FleetCategoryId | null;
  const initialCat: FleetCategoryId =
    requested && FLEET_VEHICLES[requested] ? requested : "kdh";

  const [category, setCategory] = useState<FleetCategoryId>(initialCat);
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [activeHotspotIdx, setActiveHotspotIdx] = useState<number>(0);
  const [rotationDeg, setRotationDeg] = useState<number>(20);
  const dragStartX = useRef<number | null>(null);
  const dragStartDeg = useRef<number>(20);

  const { currency, setCurrency, formatPrice, openConversionModal } = useAppState();
  const { fleetVehicles } = useCatalog();
  const vehicle = fleetVehicles[category] ?? FLEET_VEHICLES[category];
  const hasReal3d = Boolean(vehicle.model3d);
  const isRussian = locale === "ru";

  const localizedHotspots = useMemo(
    () =>
      vehicle.hotspots.map((spot) => ({
        ...spot,
        label: t(`vehicles.${category}.hotspots.${spot.id}.label`),
        description: t(`vehicles.${category}.hotspots.${spot.id}.description`),
      })),
    [vehicle.hotspots, category, t],
  );

  const activeHotspot = localizedHotspots[activeHotspotIdx] ?? localizedHotspots[0];

  const hotspots3d: Hotspot3DItem[] = useMemo(() => {
    if (!vehicle.model3d) return [];
    return vehicle.model3d.hotspotAnchors.flatMap((anchor) => {
      const match = localizedHotspots.find((spot) => spot.id === anchor.hotspotId);
      if (!match) return [];
      return [
        {
          id: match.id,
          number: match.number,
          label: match.label,
          anchor,
        },
      ];
    });
  }, [vehicle.model3d, localizedHotspots]);

  const stageCopy: FleetModelStageCopy = useMemo(
    () => ({
      dragHint: t("dragHint"),
      loadingModel: t("loadingModel"),
      webglUnavailable: t("webglUnavailable"),
      switchTo2d: t("switchTo2d"),
      stage3d: t("stage3d"),
      fallback2d: t("fallback2d"),
      viewerModeAria: t("viewerModeAria"),
      presetLabels: {
        hero: t("presets.hero"),
        side: t("presets.side"),
        front: t("presets.front"),
        rear: t("presets.rear"),
        top: t("presets.top"),
      },
      pauseSpin: t("controls.pauseSpin"),
      playSpin: t("controls.playSpin"),
      hidePins: t("controls.hidePins"),
      showPins: t("controls.showPins"),
      zoomIn: t("controls.zoomIn"),
      zoomOut: t("controls.zoomOut"),
      resetView: t("controls.resetView"),
      enterFullscreen: t("controls.enterFullscreen"),
      exitFullscreen: t("controls.exitFullscreen"),
      modelInfo: t("controls.modelInfo"),
      modelCreditPrefix: t("controls.modelCreditPrefix"),
      qualityMobile: t("controls.qualityMobile"),
      qualityDesktop: t("controls.qualityDesktop"),
      keyboardHint: t("controls.keyboardHint"),
    }),
    [t],
  );

  const fallbackNotes = t.raw(`vehicles.${category}.fallbackNotes`) as string[];
  const modelName = t(`vehicles.${category}.modelName`);
  const seatsLabel = t(`vehicles.${category}.seats`);
  const bagsLabel = t(`vehicles.${category}.bags`);
  const bestForLabel = t(`vehicles.${category}.bestFor`);

  const handleCategoryChange = (nextCat: FleetCategoryId, scrollToStage = false) => {
    setCategory(nextCat);
    setActiveHotspotIdx(0);
    setRotationDeg(20);
    if (scrollToStage) {
      stageSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectHotspotById = (hotspotId: string) => {
    const idx = localizedHotspots.findIndex((s) => s.id === hotspotId);
    if (idx !== -1) setActiveHotspotIdx(idx);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode !== "3d" || hasReal3d) return;
    if ((e.target as HTMLElement).closest("button")) return;
    dragStartX.current = e.clientX;
    dragStartDeg.current = rotationDeg;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || viewMode !== "3d" || hasReal3d) return;
    const dx = e.clientX - dragStartX.current;
    const next = (((dragStartDeg.current + dx * 0.9) % 360) + 360) % 360;
    setRotationDeg(Math.round(next));
  };

  const handlePointerUp = () => {
    dragStartX.current = null;
  };

  const isSelfDrive = vehicle.mode === "Self-Drive";
  const ctaHref = isSelfDrive
    ? `/rentals?type=${vehicle.rentalFilterType}`
    : `/build-your-trip?vehicle=${vehicle.builderVehicleId}`;
  const ctaLabel = isSelfDrive ? t("cta.checkRental") : t("cta.useInCustomTrip");
  const modeLabel = isSelfDrive
    ? t("specs.modeSelfDrive")
    : t("specs.modeWithDriver");

  const classPerks = isSelfDrive
    ? [
        tPage("selfDrivePerks.p1"),
        tPage("selfDrivePerks.p2"),
        tPage("selfDrivePerks.p3"),
        tPage("selfDrivePerks.p4"),
      ]
    : [
        tPage("driverPerks.p1"),
        tPage("driverPerks.p2"),
        tPage("driverPerks.p3"),
        tPage("driverPerks.p4"),
      ];

  const handleFleetEnquiry = () => {
    const rate = formatPrice(vehicle.dailyRateLkr);
    openConversionModal({
      channel: isRussian ? "telegram" : "whatsapp",
      title: tPage("modalTitle", { model: modelName }),
      lines: [
        { label: tPage("modalModel"), value: modelName },
        { label: tPage("modalMode"), value: modeLabel },
        { label: tPage("modalRate"), value: `${rate} (${currency})` },
      ],
      messagePreview: tPage("modalMessage", {
        model: modelName,
        mode: modeLabel,
        rate,
      }),
    });
  };

  const renderHotspotDetailStrip = (onPickHotspot?: (hotspotId: string) => void) => (
    <div className="rounded-2xl border border-[#D4C4A8]/90 bg-[#FFFDFC]/95 backdrop-blur-sm p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <div
          className="inline-flex items-center gap-1.5 shrink-0"
          role="tablist"
          aria-label={modelName}
        >
          {localizedHotspots.map((spot, idx) => {
            const active = idx === activeHotspotIdx;
            return (
              <button
                key={spot.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`${spot.number}. ${spot.label}`}
                onClick={() => {
                  if (onPickHotspot) {
                    onPickHotspot(spot.id);
                  } else {
                    setActiveHotspotIdx(idx);
                  }
                }}
                className={`w-7 h-7 rounded-full text-xs font-bold inline-flex items-center justify-center transition-colors cursor-pointer tabular-nums ${
                  active
                    ? "bg-[#0D261C] text-[#E09F3E]"
                    : "bg-[#F7F1E5] text-[#465C50] hover:text-[#0D261C] border border-[#D4C4A8]"
                }`}
              >
                {spot.number}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col min-w-0">
          <span className="font-display text-sm font-bold text-[#0D261C] truncate">
            {activeHotspot.label}
          </span>
          <span className="text-xs text-[#465C50] leading-relaxed">
            {activeHotspot.description}
          </span>
        </div>
      </div>

      <span className="text-xs font-bold text-[#0D261C] shrink-0 tabular-nums self-end sm:self-center rounded-full bg-[#F7F1E5] border border-[#D4C4A8] px-3 py-1">
        {t("specs.estDailyRate", { price: formatPrice(vehicle.dailyRateLkr) })}
      </span>
    </div>
  );

  return (
    <main className="flex-1 w-full pb-14">
      {/* EDITORIAL HERO + DOCKED 5-VEHICLE SELECTOR */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-5 md:pt-7 pb-5">
        <div className="relative overflow-hidden rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#0D261C]/15 shadow-[0_24px_60px_rgba(13,38,28,0.18)]">
          {/* Backdrop Photo */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg"
              alt="Ancient Sri Lankan stupa surrounded by palms under clear blue skies"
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
                  "linear-gradient(96deg, rgba(13, 38, 28, 0.95) 0%, rgba(13, 38, 28, 0.82) 56%, rgba(13, 38, 28, 0.50) 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(13, 38, 28, 0.34) 0%, rgba(13, 38, 28, 0.18) 45%, rgba(13, 38, 28, 0.94) 100%)",
              }}
            />
          </div>

          <div className="relative z-10 px-6 sm:px-8 lg:px-10 pt-8 sm:pt-10 pb-7 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl flex flex-col items-start gap-3.5">
              <div className="inline-flex items-center gap-2">
                <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#E09F3E]">
                  {tPage("eyebrow")}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.05] text-[#F7F1E5]">
                {tPage("headingLead")}{" "}
                <span className="text-[#E09F3E]">{tPage("headingAccent")}</span>
              </h1>

              <p className="text-sm sm:text-base text-[#EFE6D5]/90 leading-relaxed max-w-xl text-pretty">
                {tPage("subtitle")}
              </p>
            </div>

            {/* Right: Currency Toggle + Quick Nav */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div
                role="group"
                aria-label={tPage("currencyLabel")}
                className="inline-flex items-center rounded-full bg-[#15382A]/90 border border-[#EFE6D5]/18 p-1"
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
                          ? "bg-[#D4A017] text-[#0D261C]"
                          : "text-[#C8D3CD] hover:text-[#F7F1E5]"
                      }`}
                    >
                      {code}
                    </button>
                  );
                })}
              </div>

              <Link
                href="/build-your-trip"
                className="inline-flex items-center gap-2 rounded-full bg-[#0D261C]/80 hover:bg-[#15382A] backdrop-blur-md border border-[#EFE6D5]/25 text-[#F7F1E5] px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <SlidersIcon className="w-3.5 h-3.5 text-[#E09F3E]" />
                <span>{tPage("buildTripLink")}</span>
              </Link>
            </div>
          </div>

          {/* Docked Warm-White 5-Vehicle Category Selector */}
          <div className="relative z-10 px-3 sm:px-5 pb-3 sm:pb-5">
            <div
              role="tablist"
              aria-label={t("tabsAria")}
              className="rounded-[20px] bg-[#FFFDFC] text-[#0D261C] border border-[#D4C4A8]/90 shadow-[0_14px_34px_rgba(13,38,28,0.28)] p-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5"
            >
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                const spec = FLEET_VEHICLES[cat];
                const supports3d = Boolean(spec.model3d);
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleCategoryChange(cat)}
                    className={`rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer flex flex-col gap-0.5 ${
                      active
                        ? "bg-[#0D261C] text-[#F7F1E5] shadow-sm"
                        : "hover:bg-[#F7F1E5] text-[#0D261C]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-display text-xs sm:text-sm font-bold truncate">
                        {t(`vehicles.${cat}.tabLabel`)}
                      </span>
                      {supports3d && (
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none shrink-0 ${
                            active
                              ? "bg-[#D4A017] text-[#0D261C]"
                              : "bg-[#0D261C] text-[#E09F3E]"
                          }`}
                        >
                          3D
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[11px] tabular-nums">
                      <span className={active ? "text-[#C8D3CD]" : "text-[#465C50]"}>
                        {t(`vehicles.${cat}.seats`)}
                      </span>
                      <span
                        className={`font-semibold ${
                          active ? "text-[#E09F3E]" : "text-[#7A4E00]"
                        }`}
                      >
                        {formatPrice(spec.dailyRateLkr)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE 3D / 360° SHOWROOM STAGE */}
      <section
        id="fleet-stage"
        ref={stageSectionRef}
        aria-label={t("stageAria")}
        className="scroll-mt-24 w-full max-w-[1280px] mx-auto px-4 md:px-6 pb-6"
      >
        {hasReal3d && vehicle.model3d && viewMode === "3d" ? (
          <div className="rounded-[26px] overflow-hidden border border-[#D4C4A8]/85 shadow-[0_16px_44px_rgba(13,38,28,0.08)]">
            <FleetModelStage
              key={category}
              category={category}
              modelName={modelName}
              config={vehicle.model3d}
              hotspots={hotspots3d}
              activeHotspotId={activeHotspot.id}
              onSelectHotspot={handleSelectHotspotById}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              renderBottomOverlay={(onPickHotspot) =>
                renderHotspotDetailStrip(onPickHotspot)
              }
              copy={stageCopy}
            />
          </div>
        ) : (
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`rounded-[26px] border border-[#D4C4A8]/85 bg-gradient-to-b from-[#FAF7F0] via-[#F7F3EA] to-[#EFE9DC] min-h-[360px] md:min-h-[450px] relative p-4 md:p-6 flex flex-col justify-between overflow-hidden select-none shadow-[0_16px_44px_rgba(13,38,28,0.08)] ${
              viewMode === "3d" ? "cursor-grab active:cursor-grabbing" : ""
            }`}
          >
            {/* Top Stage Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 z-10">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C4A8] bg-[#FFFDFC]/95 px-3.5 py-1.5 text-xs font-semibold text-[#0D261C] shadow-2xs">
                <Rotate3dIcon className="w-3.5 h-3.5 text-[#A0762A]" />
                {viewMode === "3d" ? (
                  <span className="tabular-nums">
                    {t("dragRotate")} ({rotationDeg}°)
                  </span>
                ) : (
                  <span>{t("fallback2dHeading")}</span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden sm:inline font-display text-sm md:text-base font-bold text-[#0D261C]">
                  {modelName}
                </span>
                <div
                  className="inline-flex rounded-full border border-[#D4C4A8] bg-[#FFFDFC]/95 p-0.5 shadow-2xs"
                  role="group"
                  aria-label={t("viewerModeAria")}
                >
                  <button
                    type="button"
                    onClick={() => setViewMode("3d")}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      viewMode === "3d"
                        ? "bg-[#0D261C] text-[#F7F1E5]"
                        : "text-[#465C50] hover:text-[#0D261C]"
                    }`}
                  >
                    {t("stage3d")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("2d")}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      viewMode === "2d"
                        ? "bg-[#0D261C] text-[#F7F1E5]"
                        : "text-[#465C50] hover:text-[#0D261C]"
                    }`}
                  >
                    {t("fallback2d")}
                  </button>
                </div>
              </div>
            </div>

            {/* Center Stage */}
            {viewMode === "3d" ? (
              <div className="relative flex-1 flex flex-col items-center justify-center my-4 min-h-[220px]">
                <FleetSvg category={category} rotationDeg={rotationDeg} />
                <span className="text-xs text-[#465C50] mt-1 sm:hidden font-semibold">
                  {modelName}
                </span>

                {/* Hotspot Pins */}
                {localizedHotspots.map((spot, idx) => {
                  const active = idx === activeHotspotIdx;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setActiveHotspotIdx(idx)}
                      style={{ top: spot.top, left: spot.left }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold shadow-sm transition-colors cursor-pointer ${
                        active
                          ? "border-[#0D261C] bg-[#0D261C] text-[#F7F1E5] z-20"
                          : "border-[#D4C4A8] bg-[#FFFDFC] text-[#0D261C] hover:border-[#0D261C] z-10"
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full text-[10px] font-bold inline-flex items-center justify-center ${
                          active
                            ? "bg-[#D4A017] text-[#0D261C]"
                            : "bg-[#F7F1E5] text-[#0D261C] border border-[#D4C4A8]"
                        }`}
                      >
                        {spot.number}
                      </span>
                      <span className="hidden md:inline">{spot.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-5 items-center my-4">
                <div className="md:col-span-7 flex flex-col items-center justify-center rounded-2xl border border-[#D4C4A8]/80 bg-[#FFFDFC] p-5">
                  <FleetSvg category={category} rotationDeg={0} />
                  <span className="text-xs text-[#465C50] mt-1">
                    {modelName} - {t("fallback2dBlueprintSuffix")}
                  </span>
                </div>
                <div className="md:col-span-5 rounded-2xl border border-[#D4C4A8]/80 bg-[#FFFDFC] p-5 flex flex-col gap-2.5">
                  <span className="text-xs font-semibold text-[#A0762A]">
                    {t("fallback2dSpecNotes")}
                  </span>
                  <ul className="flex flex-col gap-2 text-sm text-[#0D261C]">
                    {fallbackNotes.map((note) => (
                      <li key={note} className="flex items-start gap-2">
                        <CheckIcon className="w-4 h-4 text-[#A0762A] shrink-0 mt-0.5" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Active Hotspot Strip */}
            <div className="z-10">{renderHotspotDetailStrip()}</div>
          </div>
        )}
      </section>

      {/* ARCHITECTURAL SPECS + DARK EVERGREEN RATE & ACTION CARD */}
      <section
        aria-label={t("specsAria")}
        className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pb-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: 4 Spec Tiles + Included Perks */}
          <div className="lg:col-span-8 rounded-[24px] border border-[#D4C4A8]/85 bg-[#FFFDFC] p-5 sm:p-6 shadow-[0_10px_28px_rgba(13,38,28,0.05)] flex flex-col justify-between gap-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-[#D4C4A8]/70 bg-[#F7F1E5]/60 p-4 flex flex-col gap-1">
                <span className="text-xs font-medium text-[#465C50]">
                  {t("specs.seats")}
                </span>
                <span className="font-display text-lg font-bold text-[#0D261C] tabular-nums">
                  {seatsLabel}
                </span>
              </div>
              <div className="rounded-2xl border border-[#D4C4A8]/70 bg-[#F7F1E5]/60 p-4 flex flex-col gap-1">
                <span className="text-xs font-medium text-[#465C50]">
                  {t("specs.bags")}
                </span>
                <span className="font-display text-lg font-bold text-[#0D261C] tabular-nums">
                  {bagsLabel}
                </span>
              </div>
              <div className="rounded-2xl border border-[#D4C4A8]/70 bg-[#F7F1E5]/60 p-4 flex flex-col gap-1">
                <span className="text-xs font-medium text-[#465C50]">
                  {t("specs.mode")}
                </span>
                <span className="font-display text-lg font-bold text-[#0D261C]">
                  {modeLabel}
                </span>
              </div>
              <div className="rounded-2xl border border-[#D4C4A8]/70 bg-[#F7F1E5]/60 p-4 flex flex-col gap-1">
                <span className="text-xs font-medium text-[#465C50]">
                  {t("specs.bestFor")}
                </span>
                <span className="font-display text-lg font-bold text-[#0D261C]">
                  {bestForLabel}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#D4C4A8]/65 flex flex-col gap-3">
              <span className="text-xs font-semibold text-[#A0762A]">
                {tPage("includedHeading")}
              </span>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {classPerks.map((perk) => (
                  <li
                    key={perk}
                    className="flex items-start gap-2 text-xs sm:text-sm text-[#0D261C]"
                  >
                    <CheckIcon className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Dark Evergreen Rate & Action Card */}
          <div className="lg:col-span-4 rounded-[24px] bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/14 p-6 shadow-[0_18px_46px_rgba(13,38,28,0.18)] flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#E09F3E]">
                {modelName}
              </span>
              <span className="text-xs text-[#C8D3CD]">
                {tPage("dailyRateLabel")}
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="font-display text-3xl font-extrabold text-[#F7F1E5] tabular-nums">
                  {formatPrice(vehicle.dailyRateLkr)}
                </span>
                <span className="text-xs font-medium text-[#C8D3CD]">
                  {tPage("perDay")}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <Link
                href={ctaHref}
                className="group w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-xs sm:text-sm font-bold px-5 py-3 shadow-md transition-colors"
              >
                <span>{ctaLabel}</span>
                <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              <button
                type="button"
                onClick={handleFleetEnquiry}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#15382A] hover:bg-[#1B4635] border border-[#EFE6D5]/18 text-[#F7F1E5] text-xs font-semibold px-4 py-2.5 transition-colors cursor-pointer"
              >
                {isRussian ? (
                  <TelegramIcon className="w-4 h-4 text-[#38BDF8]" />
                ) : (
                  <WhatsAppIcon className="w-4 h-4 text-[#4ADE80]" />
                )}
                <span>
                  {isRussian ? tPage("enquireTelegram") : tPage("enquireWhatsApp")}
                </span>
              </button>

              <span className="text-[11px] text-[#C8D3CD]/85 text-center leading-snug pt-0.5">
                {isSelfDrive ? t("cta.selfDriveNote") : t("cta.driverNote")}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SIDE-BY-SIDE 5-CLASS QUICK COMPARISON TABLE */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pb-4">
        <div className="flex flex-col gap-2 mb-6">
          <div className="inline-flex items-center gap-2">
            <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#A0762A]">
              {tPage("compareEyebrow")}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D261C]">
            {tPage("compareHeading")}
          </h2>
          <p className="text-xs sm:text-sm text-[#465C50] max-w-2xl">
            {tPage("compareSubtitle")}
          </p>
        </div>

        <div className="rounded-[24px] border border-[#D4C4A8]/85 bg-[#FFFDFC] shadow-[0_10px_28px_rgba(13,38,28,0.05)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F1E5]/75 border-b border-[#D4C4A8]/75 text-xs font-semibold text-[#465C50]">
                  <th className="py-3.5 pl-5 pr-3">{tPage("compareCols.vehicle")}</th>
                  <th className="py-3.5 px-3">{tPage("compareCols.seats")}</th>
                  <th className="py-3.5 px-3">{tPage("compareCols.bags")}</th>
                  <th className="py-3.5 px-3">{tPage("compareCols.mode")}</th>
                  <th className="py-3.5 px-3">{tPage("compareCols.bestFor")}</th>
                  <th className="py-3.5 px-3 text-right">{tPage("compareCols.rate")}</th>
                  <th className="py-3.5 pl-3 pr-5 text-right">{tPage("compareCols.action")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4C4A8]/55 text-xs sm:text-sm">
                {CATEGORIES.map((cat) => {
                  const item = FLEET_VEHICLES[cat];
                  const active = cat === category;
                  const itemSelfDrive = item.mode === "Self-Drive";
                  return (
                    <tr
                      key={cat}
                      className={`transition-colors ${
                        active ? "bg-[#F7F1E5]/85" : "hover:bg-[#F7F1E5]/40"
                      }`}
                    >
                      <td className="py-3.5 pl-5 pr-3 font-display font-bold text-[#0D261C]">
                        <div className="flex items-center gap-2">
                          <span>{t(`vehicles.${cat}.modelName`)}</span>
                          {item.model3d && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#0D261C] text-[#E09F3E]">
                              3D
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-[#465C50] tabular-nums">
                        {t(`vehicles.${cat}.seats`)}
                      </td>
                      <td className="py-3.5 px-3 text-[#465C50] tabular-nums">
                        {t(`vehicles.${cat}.bags`)}
                      </td>
                      <td className="py-3.5 px-3 text-[#465C50]">
                        {itemSelfDrive
                          ? t("specs.modeSelfDrive")
                          : t("specs.modeWithDriver")}
                      </td>
                      <td className="py-3.5 px-3 text-[#465C50]">
                        {t(`vehicles.${cat}.bestFor`)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-display font-bold text-[#0D261C] tabular-nums">
                        {formatPrice(item.dailyRateLkr)}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <button
                          type="button"
                          onClick={() => handleCategoryChange(cat, true)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? "bg-[#0D261C] text-[#E09F3E]"
                              : "border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] text-[#0D261C]"
                          }`}
                        >
                          {active ? tPage("viewingBtn") : tPage("inspectBtn")}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
