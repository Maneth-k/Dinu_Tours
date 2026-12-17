"use client";

import React, { Suspense, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import type { FleetCategoryId } from "@/data/destinations";
import { FLEET_VEHICLES } from "@/data/fleet";
import { useAppState } from "@/context/AppStateContext";
import { FleetSvg } from "@/components/fleet/FleetSvg";
import { ArrowRightIcon, Rotate3dIcon } from "@/components/ui/Icons";

const CATEGORIES: FleetCategoryId[] = ["scooter", "tuk", "car", "kdh", "bus"];

function FleetShowcaseInner() {
  const searchParams = useSearchParams();
  const requested = searchParams.get("vehicle") as FleetCategoryId | null;
  const initialCat: FleetCategoryId = requested && FLEET_VEHICLES[requested] ? requested : "kdh";

  const [category, setCategory] = useState<FleetCategoryId>(initialCat);
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [activeHotspotIdx, setActiveHotspotIdx] = useState<number>(0);
  const [rotationDeg, setRotationDeg] = useState<number>(20);
  const dragStartX = useRef<number | null>(null);
  const dragStartDeg = useRef<number>(20);

  const { formatPrice } = useAppState();
  const vehicle = FLEET_VEHICLES[category];
  const activeHotspot = vehicle.hotspots[activeHotspotIdx] ?? vehicle.hotspots[0];

  const handleCategoryChange = (nextCat: FleetCategoryId) => {
    setCategory(nextCat);
    setActiveHotspotIdx(0);
    setRotationDeg(20);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode !== "3d") return;
    if ((e.target as HTMLElement).closest("button")) return;
    dragStartX.current = e.clientX;
    dragStartDeg.current = rotationDeg;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || viewMode !== "3d") return;
    const dx = e.clientX - dragStartX.current;
    const next = ((dragStartDeg.current + dx * 0.9) % 360 + 360) % 360;
    setRotationDeg(Math.round(next));
  };

  const handlePointerUp = () => {
    dragStartX.current = null;
  };

  const isSelfDrive = vehicle.mode === "Self-Drive";
  const ctaHref = isSelfDrive
    ? `/rentals?type=${vehicle.rentalFilterType}`
    : `/build-your-trip?vehicle=${vehicle.builderVehicleId}`;
  const ctaLabel = isSelfDrive
    ? "Check Rental Availability"
    : "Use This Vehicle in a Custom Trip";

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 py-8 md:py-10 flex flex-col gap-6 md:gap-8">
      {/* Header + Category Tabs */}
      <div className="flex flex-col items-center text-center gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-wf-muted">
            Interactive 3D Fleet Showcase
          </span>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-wf-ink">
            Explore Our Fleet in 360°
          </h1>
        </div>

        {/* Horizontally scrollable on mobile, centered on desktop */}
        <div
          className="w-full md:w-auto flex md:inline-flex overflow-x-auto no-scrollbar items-center md:justify-center rounded-full border border-wf-border-subtle bg-wf-surface p-1 gap-1"
          role="tablist"
          aria-label="Vehicle categories"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(cat)}
                className={`shrink-0 rounded-full px-4 md:px-5 py-2 text-xs md:text-sm font-medium transition-colors ${
                  active
                    ? "bg-wf-accent text-wf-on-accent"
                    : "text-wf-muted hover:text-wf-ink"
                }`}
              >
                {FLEET_VEHICLES[cat].tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive 3D Stage Canvas + 2D Fallback Toggle */}
      <section
        aria-label="Interactive 3D vehicle stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`rounded-xl border border-dashed border-wf-border wireframe-box min-h-[340px] md:min-h-[430px] relative p-4 md:p-6 flex flex-col justify-between overflow-hidden select-none ${
          viewMode === "3d" ? "cursor-grab active:cursor-grabbing" : ""
        }`}
      >
        {/* Top Stage Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 z-10">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-wf-border-subtle bg-wf-bg px-3 py-1 text-xs font-medium text-wf-ink">
            <Rotate3dIcon className="w-3.5 h-3.5 text-wf-accent" />
            {viewMode === "3d" ? (
              <span className="tabular-nums">360° Drag to Rotate ({rotationDeg}°)</span>
            ) : (
              <span>2D Schematic Fallback View</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-display text-base md:text-lg font-semibold text-wf-ink">
              {vehicle.modelName}
            </span>
            <div
              className="inline-flex rounded-full border border-wf-border-subtle bg-wf-bg p-0.5"
              role="group"
              aria-label="Viewer mode"
            >
              <button
                type="button"
                onClick={() => setViewMode("3d")}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  viewMode === "3d" ? "bg-wf-accent text-wf-on-accent" : "text-wf-muted"
                }`}
              >
                3D Stage
              </button>
              <button
                type="button"
                onClick={() => setViewMode("2d")}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  viewMode === "2d" ? "bg-wf-accent text-wf-on-accent" : "text-wf-muted"
                }`}
              >
                2D Fallback
              </button>
            </div>
          </div>
        </div>

        {/* Center Stage */}
        {viewMode === "3d" ? (
          <div className="relative flex-1 flex flex-col items-center justify-center my-4 min-h-[210px]">
            <FleetSvg category={category} rotationDeg={rotationDeg} />
            <span className="text-xs text-wf-muted mt-1 sm:hidden font-medium">
              {vehicle.modelName}
            </span>

            {/* Hotspot Pins */}
            {vehicle.hotspots.map((spot, idx) => {
              const active = idx === activeHotspotIdx;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveHotspotIdx(idx)}
                  style={{ top: spot.top, left: spot.left }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium shadow-sm transition-colors ${
                    active
                      ? "border-wf-accent bg-wf-accent text-wf-on-accent z-20"
                      : "border-wf-border bg-wf-bg text-wf-ink hover:border-wf-ink z-10"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] font-bold inline-flex items-center justify-center ${
                      active ? "bg-wf-on-accent text-wf-accent" : "bg-wf-surface text-wf-ink border border-wf-border"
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
            <div className="md:col-span-7 flex flex-col items-center justify-center rounded-xl border border-wf-border-subtle bg-wf-bg p-4">
              <FleetSvg category={category} rotationDeg={0} />
              <span className="text-xs text-wf-muted mt-1">{vehicle.modelName} — 2D Fallback Blueprint</span>
            </div>
            <div className="md:col-span-5 rounded-xl border border-wf-border-subtle bg-wf-bg p-4 flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-wf-muted">
                Low-Bandwidth 2D Spec Notes
              </span>
              <ul className="flex flex-col gap-1.5 text-sm text-wf-ink">
                {vehicle.fallback2dNotes.map((note) => (
                  <li key={note}>• {note}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Active Hotspot Detail Strip (Clean & non-overlapping on mobile and desktop) */}
        <div className="z-10 rounded-xl border border-wf-border-subtle bg-wf-bg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-start sm:items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-wf-accent text-wf-on-accent text-xs font-semibold flex items-center justify-center shrink-0">
              {activeHotspot.number}
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-wf-ink">{activeHotspot.label}</span>
              <span className="text-xs text-wf-muted">{activeHotspot.description}</span>
            </div>
          </div>
          <span className="text-xs text-wf-muted shrink-0 tabular-nums">
            Est. {formatPrice(vehicle.dailyRateLkr)} / day
          </span>
        </div>
      </section>

      {/* Specs & Action Bar */}
      <section
        aria-label="Vehicle specifications and action"
        className="rounded-xl border border-wf-border-subtle bg-wf-surface p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
      >
        <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-lg border border-wf-border-subtle bg-wf-bg p-3.5 flex flex-col gap-0.5">
            <span className="text-xs text-wf-muted">Seats</span>
            <span className="font-display text-lg font-semibold text-wf-ink tabular-nums">
              {vehicle.seats}
            </span>
          </div>
          <div className="rounded-lg border border-wf-border-subtle bg-wf-bg p-3.5 flex flex-col gap-0.5">
            <span className="text-xs text-wf-muted">Bags</span>
            <span className="font-display text-lg font-semibold text-wf-ink tabular-nums">
              {vehicle.bags}
            </span>
          </div>
          <div className="rounded-lg border border-wf-border-subtle bg-wf-bg p-3.5 flex flex-col gap-0.5">
            <span className="text-xs text-wf-muted">Mode</span>
            <span className="font-display text-lg font-semibold text-wf-ink">
              {vehicle.mode}
            </span>
          </div>
          <div className="rounded-lg border border-wf-border-subtle bg-wf-bg p-3.5 flex flex-col gap-0.5">
            <span className="text-xs text-wf-muted">Best For</span>
            <span className="font-display text-lg font-semibold text-wf-ink">
              {vehicle.bestFor}
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-1.5">
          <Link
            href={ctaHref}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-wf-accent text-wf-on-accent text-sm font-medium px-5 py-3.5 hover:opacity-90 transition-opacity"
          >
            {ctaLabel}
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
          <span className="text-[11px] text-wf-muted text-center">
            {isSelfDrive
              ? "Self-drive vehicles are booked via live rental availability"
              : "Pre-selects this vehicle inside the Custom Package Builder"}
          </span>
        </div>
      </section>
    </main>
  );
}

export default function FleetPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 text-sm text-wf-muted">
          Loading fleet showcase wireframe...
        </main>
      }
    >
      <FleetShowcaseInner />
    </Suspense>
  );
}
