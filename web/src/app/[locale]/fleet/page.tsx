"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import type { FleetCategoryId } from "@/data/destinations";
import { FLEET_VEHICLES } from "@/data/fleet";
import { useAppState } from "@/context/AppStateContext";
import { FleetSvg } from "@/components/fleet/FleetSvg";
import {
  FleetModelStage,
  type FleetModelStageCopy,
} from "@/components/fleet/FleetModelStage";
import type { Hotspot3DItem } from "@/components/fleet/Hotspots3D";
import { ArrowRightIcon, Rotate3dIcon } from "@/components/ui/Icons";

const CATEGORIES: FleetCategoryId[] = ["scooter", "tuk", "car", "kdh", "bus"];

function FleetShowcaseInner() {
  const t = useTranslations("fleet");
  const searchParams = useSearchParams();
  const requested = searchParams.get("vehicle") as FleetCategoryId | null;
  const initialCat: FleetCategoryId =
    requested && FLEET_VEHICLES[requested] ? requested : "kdh";

  const [category, setCategory] = useState<FleetCategoryId>(initialCat);
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [activeHotspotIdx, setActiveHotspotIdx] = useState<number>(0);
  const [rotationDeg, setRotationDeg] = useState<number>(20);
  const dragStartX = useRef<number | null>(null);
  const dragStartDeg = useRef<number>(20);

  const { formatPrice } = useAppState();
  const vehicle = FLEET_VEHICLES[category];
  const hasReal3d = Boolean(vehicle.model3d);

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

  const handleCategoryChange = (nextCat: FleetCategoryId) => {
    setCategory(nextCat);
    setActiveHotspotIdx(0);
    setRotationDeg(20);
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

  const renderHotspotDetailStrip = (onPickHotspot?: (hotspotId: string) => void) => (
    <div className="rounded-xl border border-evergreen/12 bg-brand-white/95 backdrop-blur-sm p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <div
          className="inline-flex items-center gap-1 shrink-0"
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
                className={`w-7 h-7 rounded-full text-xs font-semibold inline-flex items-center justify-center transition-colors cursor-pointer ${
                  active
                    ? "bg-wf-accent text-wf-on-accent"
                    : "bg-wf-surface text-wf-muted hover:text-wf-ink border border-wf-border-subtle"
                }`}
              >
                {spot.number}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col min-w-0">
          <span className="text-sm font-semibold text-wf-ink truncate">
            {activeHotspot.label}
          </span>
          <span className="text-xs text-wf-muted leading-relaxed">
            {activeHotspot.description}
          </span>
        </div>
      </div>

      <span className="text-xs font-medium text-wf-muted shrink-0 tabular-nums self-end sm:self-center">
        {t("specs.estDailyRate", { price: formatPrice(vehicle.dailyRateLkr) })}
      </span>
    </div>
  );

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 py-8 md:py-10 flex flex-col gap-6 md:gap-8">
      {/* Header + Category Tabs */}
      <div className="flex flex-col items-center text-center gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-wf-muted">{t("eyebrow")}</span>
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-wf-ink">
            {t("title")}
          </h1>
        </div>

        {/* Horizontally scrollable on mobile, centered on desktop */}
        <div
          className="w-full md:w-auto flex md:inline-flex overflow-x-auto no-scrollbar items-center md:justify-center rounded-full border border-wf-border-subtle bg-wf-surface p-1 gap-1"
          role="tablist"
          aria-label={t("tabsAria")}
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            const supports3d = Boolean(FLEET_VEHICLES[cat].model3d);
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(cat)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 md:px-5 py-2 text-xs md:text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-wf-accent text-wf-on-accent"
                    : "text-wf-muted hover:text-wf-ink"
                }`}
              >
                <span>{t(`vehicles.${cat}.tabLabel`)}</span>
                {supports3d && (
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none ${
                      active
                        ? "bg-brand-white/20 text-brand-white"
                        : "bg-evergreen/10 text-evergreen"
                    }`}
                  >
                    3D
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive 3D Stage (Real WebGL for vehicles with model3d, SVG showcase / 2D fallback otherwise) */}
      {hasReal3d && vehicle.model3d && viewMode === "3d" ? (
        <section aria-label={t("stageAria")}>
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
            renderBottomOverlay={(onPickHotspot) => renderHotspotDetailStrip(onPickHotspot)}
            copy={stageCopy}
          />
        </section>
      ) : (
        <section
          aria-label={t("stageAria")}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`rounded-2xl border border-wf-border-subtle bg-gradient-to-b from-[#FAF7F0] via-[#F7F3EA] to-[#EFE9DC] min-h-[340px] md:min-h-[430px] relative p-4 md:p-6 flex flex-col justify-between overflow-hidden select-none ${
            viewMode === "3d" ? "cursor-grab active:cursor-grabbing" : ""
          }`}
        >
          {/* Top Stage Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 z-10">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-evergreen/12 bg-brand-white/90 px-3 py-1.5 text-xs font-medium text-wf-ink">
              <Rotate3dIcon className="w-3.5 h-3.5 text-wf-accent" />
              {viewMode === "3d" ? (
                <span className="tabular-nums">
                  {t("dragRotate")} ({rotationDeg}°)
                </span>
              ) : (
                <span>{t("fallback2dHeading")}</span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline font-display text-sm md:text-base font-semibold text-wf-ink">
                {modelName}
              </span>
              <div
                className="inline-flex rounded-full border border-evergreen/12 bg-brand-white/90 p-0.5"
                role="group"
                aria-label={t("viewerModeAria")}
              >
                <button
                  type="button"
                  onClick={() => setViewMode("3d")}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === "3d"
                      ? "bg-wf-accent text-wf-on-accent"
                      : "text-wf-muted hover:text-wf-ink"
                  }`}
                >
                  {t("stage3d")}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("2d")}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === "2d"
                      ? "bg-wf-accent text-wf-on-accent"
                      : "text-wf-muted hover:text-wf-ink"
                  }`}
                >
                  {t("fallback2d")}
                </button>
              </div>
            </div>
          </div>

          {/* Center Stage */}
          {viewMode === "3d" ? (
            <div className="relative flex-1 flex flex-col items-center justify-center my-4 min-h-[210px]">
              <FleetSvg category={category} rotationDeg={rotationDeg} />
              <span className="text-xs text-wf-muted mt-1 sm:hidden font-medium">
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
                    className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium shadow-sm transition-colors cursor-pointer ${
                      active
                        ? "border-wf-accent bg-wf-accent text-wf-on-accent z-20"
                        : "border-evergreen/20 bg-brand-white text-wf-ink hover:border-evergreen z-10"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full text-[10px] font-bold inline-flex items-center justify-center ${
                        active
                          ? "bg-wf-on-accent text-wf-accent"
                          : "bg-wf-surface text-wf-ink border border-evergreen/20"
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
              <div className="md:col-span-7 flex flex-col items-center justify-center rounded-xl border border-wf-border-subtle bg-brand-white p-4">
                <FleetSvg category={category} rotationDeg={0} />
                <span className="text-xs text-wf-muted mt-1">
                  {modelName} — {t("fallback2dBlueprintSuffix")}
                </span>
              </div>
              <div className="md:col-span-5 rounded-xl border border-wf-border-subtle bg-brand-white p-4 flex flex-col gap-2">
                <span className="text-xs font-medium text-wf-muted">
                  {t("fallback2dSpecNotes")}
                </span>
                <ul className="flex flex-col gap-1.5 text-sm text-wf-ink">
                  {fallbackNotes.map((note) => (
                    <li key={note}>• {note}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Active Hotspot Detail Strip */}
          <div className="z-10">{renderHotspotDetailStrip()}</div>
        </section>
      )}

      {/* Specs & Action Bar */}
      <section
        aria-label={t("specsAria")}
        className="rounded-2xl border border-wf-border-subtle bg-wf-surface p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
      >
        <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-xl border border-wf-border-subtle bg-wf-bg p-3.5 flex flex-col gap-0.5">
            <span className="text-xs text-wf-muted">{t("specs.seats")}</span>
            <span className="font-display text-lg font-semibold text-wf-ink tabular-nums">
              {seatsLabel}
            </span>
          </div>
          <div className="rounded-xl border border-wf-border-subtle bg-wf-bg p-3.5 flex flex-col gap-0.5">
            <span className="text-xs text-wf-muted">{t("specs.bags")}</span>
            <span className="font-display text-lg font-semibold text-wf-ink tabular-nums">
              {bagsLabel}
            </span>
          </div>
          <div className="rounded-xl border border-wf-border-subtle bg-wf-bg p-3.5 flex flex-col gap-0.5">
            <span className="text-xs text-wf-muted">{t("specs.mode")}</span>
            <span className="font-display text-lg font-semibold text-wf-ink">
              {modeLabel}
            </span>
          </div>
          <div className="rounded-xl border border-wf-border-subtle bg-wf-bg p-3.5 flex flex-col gap-0.5">
            <span className="text-xs text-wf-muted">{t("specs.bestFor")}</span>
            <span className="font-display text-lg font-semibold text-wf-ink">
              {bestForLabel}
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-1.5">
          <Link
            href={ctaHref}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-wf-accent text-wf-on-accent text-sm font-medium px-5 py-3.5 hover:opacity-90 transition-opacity"
          >
            {ctaLabel}
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
          <span className="text-[11px] text-wf-muted text-center">
            {isSelfDrive ? t("cta.selfDriveNote") : t("cta.driverNote")}
          </span>
        </div>
      </section>
    </main>
  );
}

function FleetLoadingFallback() {
  const t = useTranslations("fleet");
  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 text-sm text-wf-muted">
      {t("loadingPage")}
    </main>
  );
}

export default function FleetPage() {
  return (
    <Suspense fallback={<FleetLoadingFallback />}>
      <FleetShowcaseInner />
    </Suspense>
  );
}
