"use client";

import React, { Suspense, useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useAppState } from "@/context/AppStateContext";
import {
  calculateRouteDistanceKm,
  DESTINATIONS,
  ROUTE_PRESETS,
  type BuilderVehicleId,
  type CurrencyCode,
} from "@/data/destinations";
import { BUILDER_ADDONS, BUILDER_VEHICLES, PARTNER_HOTELS } from "@/data/fleet";
import { PACKAGES } from "@/data/packages";
import { CheckIcon, WhatsAppIcon } from "@/components/ui/Icons";

type StayMode = "curated" | "partner" | "byo";
type StayTier = "budget" | "mid" | "luxury";

const TIER_NIGHTLY_LKR: Record<StayTier, { label: string; rate: number }> = {
  budget: { label: "Budget", rate: 12000 },
  mid: { label: "Mid-Range", rate: 18000 },
  luxury: { label: "Luxury", rate: 35000 },
};

function addDaysIso(startIso: string, nights: number): string {
  const d = new Date(startIso);
  d.setDate(d.getDate() + nights);
  return d.toISOString().slice(0, 10);
}

function BuilderInner() {
  const searchParams = useSearchParams();
  const packageParam = searchParams.get("package");
  const presetParam = searchParams.get("preset");
  const vehicleParam = searchParams.get("vehicle") as BuilderVehicleId | null;
  const stopParam = searchParams.get("stop");

  const matchedPkg = packageParam ? PACKAGES.find((p) => p.id === packageParam) : undefined;
  const matchedPreset = presetParam
    ? ROUTE_PRESETS.find((r) => r.id === presetParam)
    : matchedPkg
    ? ROUTE_PRESETS.find((r) => r.id === matchedPkg.presetId)
    : undefined;

  const initialStops = matchedPkg
    ? matchedPkg.stops
    : matchedPreset
    ? matchedPreset.stops
    : stopParam && DESTINATIONS.some((d) => d.id === stopParam)
    ? ["colombo", stopParam]
    : ["colombo", "kandy", "ella"];

  const initialNights = matchedPkg?.nights ?? matchedPreset?.nights ?? 3;
  const initialVehicle: BuilderVehicleId =
    vehicleParam && BUILDER_VEHICLES.some((v) => v.id === vehicleParam)
      ? vehicleParam
      : matchedPkg?.recommendedVehicle ?? matchedPreset?.recommendedVehicle ?? "kdh";

  const { currency, setCurrency, formatPrice, openConversionModal } = useAppState();

  const [routeMode, setRouteMode] = useState<"fixed" | "custom">(
    matchedPreset || matchedPkg ? "fixed" : "custom"
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    matchedPreset?.id ?? "misty-ella"
  );
  const [stops, setStops] = useState<string[]>(initialStops);
  const [startDate, setStartDate] = useState("2026-12-15");
  const [endDate, setEndDate] = useState(() => addDaysIso("2026-12-15", initialNights));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [vehicleId, setVehicleId] = useState<BuilderVehicleId>(initialVehicle);
  const [stayMode, setStayMode] = useState<StayMode>("curated");
  const [stayTier, setStayTier] = useState<StayTier>(matchedPkg?.stayTier ?? "mid");
  const [partnerHotelId, setPartnerHotelId] = useState<string>(PARTNER_HOTELS[0].id);
  const [checkedAddons, setCheckedAddons] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(BUILDER_ADDONS.map((a) => [a.id, a.defaultChecked]))
  );
  const [mobileBreakdownOpen, setMobileBreakdownOpen] = useState(false);

  const prefillLabel = matchedPkg
    ? `Pre-filled from package: ${matchedPkg.title}`
    : matchedPreset
    ? `Pre-filled from route: ${matchedPreset.title}`
    : vehicleParam
    ? `Pre-selected vehicle from 3D Fleet`
    : null;

  const nights = useMemo(() => {
    const s = new Date(startDate);
    const e = new Date(endDate);
    const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  }, [startDate, endDate]);

  const dateInvalid = useMemo(() => {
    return new Date(endDate) <= new Date(startDate);
  }, [startDate, endDate]);

  const selectedVehicle = BUILDER_VEHICLES.find((v) => v.id === vehicleId) ?? BUILDER_VEHICLES[1];
  const selectedHotel = PARTNER_HOTELS.find((h) => h.id === partnerHotelId) ?? PARTNER_HOTELS[0];
  const totalTravelers = adults + children;
  const capacityExceeded = totalTravelers > selectedVehicle.maxPax;

  const distanceKm = useMemo(() => {
    if (routeMode === "fixed") {
      const p = ROUTE_PRESETS.find((r) => r.id === selectedPresetId);
      if (p) return p.distanceKm;
    }
    return calculateRouteDistanceKm(stops);
  }, [routeMode, selectedPresetId, stops]);

  const stopNames = useMemo(
    () => stops.map((id) => DESTINATIONS.find((d) => d.id === id)?.name || id),
    [stops]
  );

  const vehicleSubtotal = selectedVehicle.dailyRateLkr * nights;
  const stayNightly =
    stayMode === "byo"
      ? 0
      : stayMode === "partner"
      ? selectedHotel.nightlyLkr
      : TIER_NIGHTLY_LKR[stayTier].rate;
  const staySubtotal = stayNightly * nights;
  const addonsSubtotal = BUILDER_ADDONS.reduce(
    (sum, addon) => (checkedAddons[addon.id] ? sum + addon.priceLkr : sum),
    0
  );
  const totalEstimate = vehicleSubtotal + staySubtotal + addonsSubtotal;

  const selectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = ROUTE_PRESETS.find((r) => r.id === presetId);
    if (!preset) return;
    setStops(preset.stops);
    setVehicleId(preset.recommendedVehicle);
    setEndDate(addDaysIso(startDate, preset.nights));
  };

  const toggleStop = (stopId: string) => {
    setStops((prev) =>
      prev.includes(stopId) ? prev.filter((id) => id !== stopId) : [...prev, stopId]
    );
  };

  const buildPayloadAndOpen = (channel: "whatsapp" | "email") => {
    const activeAddonNames = BUILDER_ADDONS.filter((a) => checkedAddons[a.id]).map((a) => a.label);
    const staySummary =
      stayMode === "byo"
        ? "BYO Hotel (Deducted)"
        : stayMode === "partner"
        ? selectedHotel.name
        : `Curated Stay (${TIER_NIGHTLY_LKR[stayTier].label})`;

    openConversionModal({
      channel,
      title: channel === "whatsapp" ? "Send Quote to WhatsApp" : "Request Quote via Email",
      lines: [
        { label: "Route", value: stopNames.join(" → ") || "Custom" },
        { label: "Dates", value: `${startDate} → ${endDate} (${nights} Nights)` },
        { label: "Travelers", value: `${adults} Adults${children ? `, ${children} Children` : ""}` },
        { label: "Vehicle", value: `${selectedVehicle.name} (${formatPrice(vehicleSubtotal)})` },
        {
          label: "Accommodation",
          value: staySubtotal === 0 ? "BYO (Deducted)" : `${staySummary} (${formatPrice(staySubtotal)})`,
        },
        {
          label: "Add-ons",
          value: activeAddonNames.length ? `${activeAddonNames.join(", ")} (${formatPrice(addonsSubtotal)})` : "None",
        },
      ],
      totalLabel: formatPrice(totalEstimate),
      messagePreview: `Hi TrueWay Lanka! Please confirm availability for my custom Sri Lanka trip:\n• Route: ${stopNames.join(" → ")}\n• Dates: ${startDate} to ${endDate} (${nights} nights)\n• Group: ${adults} Adults${children ? `, ${children} Children` : ""}\n• Vehicle: ${selectedVehicle.name}\n• Stay: ${staySummary}\n• Add-ons: ${activeAddonNames.join(", ") || "None"}\n• Estimated Total: ${formatPrice(totalEstimate)}`,
    });
  };

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 py-8 pb-32 lg:pb-12">
      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-1.5">
        <span className="text-xs font-medium text-wf-muted">
          Custom Package Builder • 5-Step Modular Configurator
        </span>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-wf-ink">
          Build Your Custom Sri Lanka Trip
        </h1>
        <p className="text-sm md:text-base text-wf-muted max-w-prose">
          Configure your route, dates, vehicle, accommodation (including BYO Hotel), and add-ons—your estimated total updates live.
        </p>
        {prefillLabel && (
          <div className="mt-1 inline-flex self-start items-center gap-2 rounded-full border border-wf-border bg-wf-surface px-3 py-1 text-xs font-medium text-wf-ink">
            <CheckIcon className="w-3.5 h-3.5 text-wf-accent" />
            {prefillLabel}
          </div>
        )}
      </div>

      {/* 2-Column Asymmetric Split: 65% Left / 35% Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* LEFT COLUMN (65%) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* STEP 1: Route & Stops */}
          <section className="rounded-xl border border-wf-border-subtle bg-wf-surface p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-wf-accent text-wf-on-accent flex items-center justify-center text-xs font-semibold">
                  1
                </span>
                <h2 className="font-display text-lg font-semibold text-wf-ink">Route &amp; Stops</h2>
              </div>

              <div
                className="inline-flex rounded-lg border border-wf-border-subtle bg-wf-bg p-0.5"
                role="group"
                aria-label="Route mode"
              >
                <button
                  type="button"
                  onClick={() => setRouteMode("fixed")}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    routeMode === "fixed" ? "bg-wf-accent text-wf-on-accent" : "text-wf-muted hover:text-wf-ink"
                  }`}
                >
                  Fixed Popular Route
                </button>
                <button
                  type="button"
                  onClick={() => setRouteMode("custom")}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    routeMode === "custom" ? "bg-wf-accent text-wf-on-accent" : "text-wf-muted hover:text-wf-ink"
                  }`}
                >
                  Custom Stops
                </button>
              </div>
            </div>

            {routeMode === "fixed" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ROUTE_PRESETS.map((preset) => {
                  const active = selectedPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => selectPreset(preset.id)}
                      className={`text-left rounded-lg p-3 flex flex-col gap-1 transition-colors ${
                        active
                          ? "border-2 border-wf-accent bg-wf-bg"
                          : "border border-wf-border-subtle bg-wf-bg hover:border-wf-ink"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-wf-ink">{preset.title}</span>
                        <span className="text-[11px] text-wf-muted tabular-nums">
                          {preset.nights}N • {preset.distanceKm} km
                        </span>
                      </div>
                      <span className="text-xs text-wf-muted">{preset.summary}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <span className="text-xs text-wf-muted">
                  Toggle stops in order of travel:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {DESTINATIONS.map((dest) => {
                    const selected = stops.includes(dest.id);
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => toggleStop(dest.id)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 border transition-colors ${
                          selected
                            ? "border-wf-accent bg-wf-accent text-wf-on-accent"
                            : "border-wf-border-subtle bg-wf-bg text-wf-ink hover:border-wf-ink"
                        }`}
                      >
                        <span>{selected ? "✓" : "+"}</span>
                        {dest.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mini Route Map Preview */}
            <div className="rounded-lg border border-dashed border-wf-border bg-wf-bg p-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-16 rounded-lg border border-wf-border-subtle bg-wf-surface flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 260 360" className="w-11 h-14" fill="none" aria-hidden="true">
                    <path
                      d="M124 22C136 22 148 34 150 50C152 66 164 88 176 112C190 140 202 172 198 208C194 244 176 286 150 314C132 334 106 338 90 326C72 312 66 280 62 248C58 214 54 182 64 150C74 118 82 88 92 60C100 38 112 22 124 22Z"
                      fill="#FFFDFC"
                      stroke="#C79940"
                      strokeWidth="4"
                    />
                    {stops.length > 1 && (
                      <polyline
                        fill="none"
                        stroke="#093C2F"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={stops
                          .map((id) => {
                            const d = DESTINATIONS.find((x) => x.id === id);
                            return d ? `${d.mapX},${d.mapY}` : "";
                          })
                          .filter(Boolean)
                          .join(" ")}
                      />
                    )}
                  </svg>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-medium text-wf-ink">Mini Route Map Preview</span>
                  <span className="text-xs text-wf-muted truncate">
                    {stopNames.length ? stopNames.join(" → ") : "Select at least 1 stop"}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end shrink-0">
                <span className="text-[11px] text-wf-muted">Estimated Distance</span>
                <span className="font-display text-lg font-semibold text-wf-ink tabular-nums">
                  {distanceKm} km
                </span>
              </div>
            </div>
          </section>

          {/* STEP 2: Dates & Travelers */}
          <section className="rounded-xl border border-wf-border-subtle bg-wf-surface p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-wf-accent text-wf-on-accent flex items-center justify-center text-xs font-semibold">
                2
              </span>
              <h2 className="font-display text-lg font-semibold text-wf-ink">Dates &amp; Travelers</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="start-date" className="text-xs font-medium text-wf-muted">
                    Start Date
                  </label>
                  <input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="rounded-lg border border-wf-border-subtle bg-wf-bg px-3 py-2 text-sm text-wf-ink focus:outline-none focus:border-wf-accent"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="end-date" className="text-xs font-medium text-wf-muted">
                    End Date
                  </label>
                  <input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="rounded-lg border border-wf-border-subtle bg-wf-bg px-3 py-2 text-sm text-wf-ink focus:outline-none focus:border-wf-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-wf-border-subtle bg-wf-bg px-3 py-2 flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-wf-ink">Adults</span>
                    <span className="text-[11px] text-wf-muted">12+ yrs</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAdults((a) => Math.max(1, a - 1))}
                      aria-label="Decrease adults"
                      className="w-6 h-6 rounded border border-wf-border-subtle bg-wf-surface text-xs font-medium"
                    >
                      -
                    </button>
                    <span className="text-sm font-medium tabular-nums w-4 text-center">{adults}</span>
                    <button
                      type="button"
                      onClick={() => setAdults((a) => a + 1)}
                      aria-label="Increase adults"
                      className="w-6 h-6 rounded border border-wf-border-subtle bg-wf-surface text-xs font-medium"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-wf-border-subtle bg-wf-bg px-3 py-2 flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-wf-ink">Children</span>
                    <span className="text-[11px] text-wf-muted">2–11 yrs</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setChildren((c) => Math.max(0, c - 1))}
                      aria-label="Decrease children"
                      className="w-6 h-6 rounded border border-wf-border-subtle bg-wf-surface text-xs font-medium"
                    >
                      -
                    </button>
                    <span className="text-sm font-medium tabular-nums w-4 text-center">{children}</span>
                    <button
                      type="button"
                      onClick={() => setChildren((c) => c + 1)}
                      aria-label="Increase children"
                      className="w-6 h-6 rounded border border-wf-border-subtle bg-wf-surface text-xs font-medium"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {dateInvalid && (
              <p className="text-xs text-wf-warn-text">
                End date should be after start date (estimate defaults to 1 night minimum).
              </p>
            )}
          </section>

          {/* STEP 3: Choose Vehicle (With Driver) */}
          <section className="rounded-xl border border-wf-border-subtle bg-wf-surface p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-wf-accent text-wf-on-accent flex items-center justify-center text-xs font-semibold">
                  3
                </span>
                <h2 className="font-display text-lg font-semibold text-wf-ink">
                  Choose Vehicle (With Driver)
                </h2>
              </div>
              <Link
                href={`/fleet?vehicle=${selectedVehicle.fleetCategoryId}`}
                className="text-xs font-medium text-wf-ink underline underline-offset-4 hover:text-wf-muted"
              >
                Inspect in 3D Fleet →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
              {BUILDER_VEHICLES.map((v) => {
                const active = vehicleId === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVehicleId(v.id)}
                    className={`text-left rounded-lg bg-wf-bg p-4 flex flex-col justify-between gap-3 transition-colors ${
                      active ? "border-2 border-wf-accent" : "border border-wf-border-subtle hover:border-wf-ink"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-wf-ink">{v.name}</span>
                        <span className="text-xs text-wf-muted">{v.paxLabel}</span>
                      </div>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          active ? "border-wf-accent bg-wf-accent" : "border-wf-border"
                        }`}
                      >
                        {active && <span className="w-1.5 h-1.5 rounded-full bg-wf-on-accent" />}
                      </span>
                    </div>

                    <div className="text-xs text-wf-muted">
                      {v.seatsLabel} • {v.bagsLabel}
                    </div>

                    <span className="text-xs font-medium text-wf-ink tabular-nums pt-2 border-t border-wf-border-subtle">
                      {formatPrice(v.dailyRateLkr)} / day
                    </span>
                  </button>
                );
              })}
            </div>

            {capacityExceeded && (
              <div className="rounded-lg border border-wf-warn-border bg-wf-warn-bg text-wf-warn-text px-3.5 py-2 text-xs">
                Group size ({totalTravelers} travelers) exceeds {selectedVehicle.name} capacity ({selectedVehicle.maxPax} pax). Consider upgrading to a larger vehicle.
              </div>
            )}
          </section>

          {/* STEP 4: Accommodation (BYO Hotel Support) */}
          <section className="rounded-xl border border-wf-border-subtle bg-wf-surface p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-wf-accent text-wf-on-accent flex items-center justify-center text-xs font-semibold">
                4
              </span>
              <h2 className="font-display text-lg font-semibold text-wf-ink">Accommodation</h2>
            </div>

            <div className="flex flex-col gap-3">
              {/* Option 1: Agency Curated Stay */}
              <div
                onClick={() => setStayMode("curated")}
                className={`cursor-pointer rounded-lg bg-wf-bg p-4 flex flex-col gap-3 ${
                  stayMode === "curated"
                    ? "border-2 border-wf-accent"
                    : "border border-wf-border-subtle"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="stay"
                      checked={stayMode === "curated"}
                      onChange={() => setStayMode("curated")}
                      className="accent-evergreen"
                    />
                    <span className="text-sm font-medium text-wf-ink">Agency Curated Stay</span>
                  </div>
                  <span className="text-xs text-wf-muted tabular-nums">
                    {formatPrice(TIER_NIGHTLY_LKR[stayTier].rate)} / night
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pl-6">
                  {(Object.keys(TIER_NIGHTLY_LKR) as StayTier[]).map((tierKey) => {
                    const active = stayMode === "curated" && stayTier === tierKey;
                    return (
                      <button
                        key={tierKey}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setStayMode("curated");
                          setStayTier(tierKey);
                        }}
                        className={`rounded-full px-3.5 py-1 text-xs font-medium border transition-colors ${
                          active
                            ? "border-wf-accent bg-wf-accent text-wf-on-accent"
                            : "border-wf-border-subtle bg-wf-surface text-wf-ink"
                        }`}
                      >
                        {TIER_NIGHTLY_LKR[tierKey].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Option 2: Select Partner Hotel */}
              <div
                onClick={() => setStayMode("partner")}
                className={`cursor-pointer rounded-lg bg-wf-bg p-4 flex flex-col gap-2.5 ${
                  stayMode === "partner"
                    ? "border-2 border-wf-accent"
                    : "border border-wf-border-subtle"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="stay"
                      checked={stayMode === "partner"}
                      onChange={() => setStayMode("partner")}
                      className="accent-evergreen"
                    />
                    <span className="text-sm font-medium text-wf-ink">Select Partner Hotel</span>
                  </div>
                  <span className="text-xs text-wf-muted tabular-nums">
                    {formatPrice(selectedHotel.nightlyLkr)} / night
                  </span>
                </div>
                <div className="pl-6">
                  <label htmlFor="partner-hotel" className="sr-only">
                    Partner Hotel
                  </label>
                  <select
                    id="partner-hotel"
                    value={partnerHotelId}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      setStayMode("partner");
                      setPartnerHotelId(e.target.value);
                    }}
                    className="w-full rounded-lg border border-wf-border-subtle bg-wf-surface px-3 py-2 text-xs md:text-sm text-wf-ink focus:outline-none focus:border-wf-accent"
                  >
                    {PARTNER_HOTELS.map((hotel) => (
                      <option key={hotel.id} value={hotel.id}>
                        {hotel.name} ({formatPrice(hotel.nightlyLkr)}/night)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Option 3: BYO Stay */}
              <div
                onClick={() => setStayMode("byo")}
                className={`cursor-pointer rounded-lg bg-wf-bg p-4 flex flex-wrap items-center justify-between gap-2 ${
                  stayMode === "byo"
                    ? "border-2 border-wf-accent"
                    : "border border-wf-border-subtle"
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="stay"
                    checked={stayMode === "byo"}
                    onChange={() => setStayMode("byo")}
                    className="accent-evergreen"
                  />
                  <span className="text-sm font-medium text-wf-ink">
                    I&apos;ll arrange my own stay
                  </span>
                </div>
                <span className="rounded-full border border-wf-ok-border bg-wf-ok-bg text-wf-ok-text px-3 py-0.5 text-xs font-medium">
                  Deducts stay cost
                </span>
              </div>
            </div>
          </section>

          {/* STEP 5: Utilities & Add-ons */}
          <section className="rounded-xl border border-wf-border-subtle bg-wf-surface p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-wf-accent text-wf-on-accent flex items-center justify-center text-xs font-semibold">
                5
              </span>
              <h2 className="font-display text-lg font-semibold text-wf-ink">
                Utilities &amp; Add-ons
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {BUILDER_ADDONS.map((addon) => {
                const enabled = Boolean(checkedAddons[addon.id]);
                return (
                  <label
                    key={addon.id}
                    className="rounded-lg border border-wf-border-subtle bg-wf-bg p-3.5 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-wf-ink">{addon.label}</span>
                      <span className="text-xs text-wf-muted tabular-nums">
                        +{formatPrice(addon.priceLkr)}
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() =>
                        setCheckedAddons((prev) => ({
                          ...prev,
                          [addon.id]: !prev[addon.id],
                        }))
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 rounded-full bg-wf-border peer-checked:bg-wf-accent relative transition-colors after:content-[''] after:absolute after:top-1 after:left-1 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (35% Desktop Sticky Quote Summary Card) */}
        <aside className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-[116px] rounded-xl border border-wf-border bg-wf-bg p-6 shadow-sm flex-col gap-5">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-display text-lg font-semibold text-wf-ink">
              Your Custom Trip Estimate
            </h2>
            <span className="text-xs text-wf-muted tabular-nums">
              {nights} {nights === 1 ? "Night" : "Nights"} • {adults} Adults
              {children > 0 ? `, ${children} Child` : ""} • {selectedVehicle.name}
            </span>
          </div>

          {/* Currency Segmented Toggle */}
          <div
            className="grid grid-cols-3 rounded-lg border border-wf-border-subtle bg-wf-surface p-0.5"
            role="group"
            aria-label="Quote currency"
          >
            {(["LKR", "USD", "EUR"] as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                  currency === code
                    ? "bg-wf-accent text-wf-on-accent"
                    : "text-wf-muted hover:text-wf-ink"
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          {/* Itemized Subtotals */}
          <div className="flex flex-col gap-2.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-wf-muted">Route &amp; Vehicle</span>
              <span className="font-medium text-wf-ink tabular-nums">
                {formatPrice(vehicleSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-wf-muted">Accommodation</span>
              <span className="font-medium text-wf-ink tabular-nums">
                {staySubtotal === 0 ? "Deducted (BYO)" : formatPrice(staySubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-wf-muted">Utilities &amp; Add-ons</span>
              <span className="font-medium text-wf-ink tabular-nums">
                {formatPrice(addonsSubtotal)}
              </span>
            </div>
          </div>

          <div className="border-t border-wf-border-subtle pt-4 flex flex-col gap-0.5">
            <span className="text-xs font-medium text-wf-muted">Estimated Total</span>
            <span className="font-display text-3xl font-bold text-wf-ink tabular-nums">
              {formatPrice(totalEstimate)}
            </span>
          </div>

          <p className="text-xs text-wf-muted italic leading-relaxed">
            Estimated price — final quote confirmed upon hotel &amp; vehicle availability.
          </p>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => buildPayloadAndOpen("whatsapp")}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-wf-whatsapp text-wf-on-whatsapp text-sm font-medium py-3 px-4 hover:opacity-90 transition-opacity"
            >
              <WhatsAppIcon className="w-4 h-4" />
              Send Quote to WhatsApp
            </button>
            <button
              type="button"
              onClick={() => buildPayloadAndOpen("email")}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-wf-border bg-wf-bg text-wf-ink text-sm font-medium py-3 px-4 hover:bg-wf-surface transition-colors"
            >
              Request Quote via Email
            </button>
          </div>
        </aside>
      </div>

      {/* MOBILE STICKY BOTTOM PRICE BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-wf-bg border-t border-wf-border shadow-lg">
        {mobileBreakdownOpen && (
          <div className="border-b border-wf-border-subtle bg-wf-surface px-4 py-3 flex flex-col gap-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-wf-muted">Route &amp; Vehicle ({selectedVehicle.name})</span>
              <span className="font-medium text-wf-ink tabular-nums">
                {formatPrice(vehicleSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-wf-muted">Accommodation</span>
              <span className="font-medium text-wf-ink tabular-nums">
                {staySubtotal === 0 ? "Deducted (BYO)" : formatPrice(staySubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-wf-muted">Utilities &amp; Add-ons</span>
              <span className="font-medium text-wf-ink tabular-nums">
                {formatPrice(addonsSubtotal)}
              </span>
            </div>
          </div>
        )}

        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold text-wf-ink tabular-nums">
              {formatPrice(totalEstimate)}
            </span>
            <button
              type="button"
              onClick={() => setMobileBreakdownOpen((prev) => !prev)}
              className="self-start text-xs font-medium text-wf-ink underline underline-offset-4"
            >
              {mobileBreakdownOpen ? "Hide Breakdown" : "View Breakdown"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => buildPayloadAndOpen("whatsapp")}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-wf-whatsapp text-wf-on-whatsapp text-sm font-medium px-4 py-2.5 shrink-0"
          >
            <WhatsAppIcon className="w-4 h-4" />
            Send to WhatsApp
          </button>
        </div>
      </div>
    </main>
  );
}

export default function BuildYourTripPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 text-sm text-wf-muted">
          Loading custom trip builder wireframe...
        </main>
      }
    >
      <BuilderInner />
    </Suspense>
  );
}
