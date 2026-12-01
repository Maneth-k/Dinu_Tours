"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAppState } from "@/context/AppStateContext";
import {
  isVehicleAvailable,
  RENTAL_INVENTORY,
  RENTAL_LOCATIONS,
  type RentalVehicle,
  type RentalVehicleType,
} from "@/data/rentals";
import { CloseIcon, ScooterIcon, SlidersIcon, TukTukIcon, WhatsAppIcon } from "@/components/ui/Icons";

function RentalsInner() {
  const searchParams = useSearchParams();
  const initialType = searchParams.get("type");
  const defaultType: RentalVehicleType | "all" =
    initialType === "scooter" || initialType === "tuk" ? initialType : "all";

  const { formatPrice, openConversionModal } = useAppState();

  const [pickupDate, setPickupDate] = useState("2026-12-15");
  const [returnDate, setReturnDate] = useState("2026-12-19");
  const [location, setLocation] = useState("Colombo");
  const [vehicleType, setVehicleType] = useState<RentalVehicleType | "all">(defaultType);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  const rentalDays = useMemo(() => {
    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  }, [pickupDate, returnDate]);

  const filteredVehicles = useMemo(() => {
    return RENTAL_INVENTORY.filter((v) => vehicleType === "all" || v.type === vehicleType);
  }, [vehicleType]);

  const selectedVehicle: RentalVehicle | null = useMemo(
    () => RENTAL_INVENTORY.find((v) => v.id === selectedVehicleId) || null,
    [selectedVehicleId]
  );

  const handleReserveViaWhatsApp = (vehicle: RentalVehicle) => {
    const total = rentalDays * vehicle.dailyRateLkr;
    openConversionModal({
      channel: "whatsapp",
      title: `Reserve ${vehicle.name}`,
      lines: [
        { label: "Vehicle", value: vehicle.name },
        { label: "Pickup Hub", value: location },
        { label: "Dates", value: `${pickupDate} → ${returnDate} (${rentalDays} Days)` },
        { label: "Daily Rate", value: formatPrice(vehicle.dailyRateLkr) },
      ],
      totalLabel: formatPrice(total),
      messagePreview: `Hi Ceylon Trails! I'd like to reserve a ${vehicle.name} (${location}) from ${pickupDate} to ${returnDate} (${rentalDays} days). Estimated total: ${formatPrice(total)}.`,
    });
  };

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 py-8 md:py-10 flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-wf-muted">
          Self-Drive Rentals Wireframe • Scooters &amp; Tuk-Tuks
        </span>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-wf-ink">
          Rent a Ride — Scooters &amp; Tuk-Tuks
        </h1>
        <p className="text-sm md:text-base text-wf-muted max-w-prose">
          Test changing dates or pickup hubs below—vehicle availability and totals update live. Try Dec 20–28 to preview booked states.
        </p>
      </div>

      {/* Availability Filter Bar (Collapsible on Mobile, Full Grid on Desktop) */}
      <section
        aria-label="Availability filter"
        className="rounded-xl border border-wf-border-subtle bg-wf-surface p-4 flex flex-col gap-3"
      >
        {/* Mobile Filter Summary Header */}
        <div className="flex md:hidden items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <SlidersIcon className="w-4 h-4 text-wf-ink shrink-0" />
            <span className="text-sm font-medium text-wf-ink truncate tabular-nums">
              {location} • {rentalDays} Days ({pickupDate.slice(5)} → {returnDate.slice(5)})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileFilterOpen((prev) => !prev)}
            className="text-xs font-medium text-wf-ink underline underline-offset-4 shrink-0"
          >
            {mobileFilterOpen ? "Hide" : "Edit"}
          </button>
        </div>

        {/* Filter Controls */}
        <div
          className={`${
            mobileFilterOpen ? "grid" : "hidden"
          } md:grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-2 md:pt-0 border-t md:border-t-0 border-wf-border-subtle`}
        >
          <div className="md:col-span-2 flex flex-col gap-1">
            <label htmlFor="pickup-date" className="text-xs font-medium text-wf-muted">
              Pickup Date
            </label>
            <input
              id="pickup-date"
              type="date"
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              className="w-full rounded-lg border border-wf-border-subtle bg-wf-bg px-2.5 py-2 text-xs md:text-sm text-wf-ink focus:outline-none focus:border-wf-accent"
            />
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label htmlFor="return-date" className="text-xs font-medium text-wf-muted">
              Return Date
            </label>
            <input
              id="return-date"
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className="w-full rounded-lg border border-wf-border-subtle bg-wf-bg px-2.5 py-2 text-xs md:text-sm text-wf-ink focus:outline-none focus:border-wf-accent"
            />
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label htmlFor="pickup-loc" className="text-xs font-medium text-wf-muted">
              Pickup Location
            </label>
            <select
              id="pickup-loc"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-lg border border-wf-border-subtle bg-wf-bg px-2.5 py-2 text-xs md:text-sm text-wf-ink focus:outline-none focus:border-wf-accent"
            >
              {RENTAL_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 flex flex-col gap-1">
            <span className="text-xs font-medium text-wf-muted">Vehicle Type</span>
            <div
              className="grid grid-cols-3 rounded-lg border border-wf-border-subtle bg-wf-bg p-0.5"
              role="group"
              aria-label="Vehicle type filter"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "scooter", label: "Scooters" },
                  { id: "tuk", label: "Tuk-Tuks" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVehicleType(tab.id)}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                    vehicleType === tab.id
                      ? "bg-wf-accent text-wf-on-accent"
                      : "text-wf-muted hover:text-wf-ink"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 flex items-center justify-between md:justify-end">
            <span className="text-xs text-wf-muted tabular-nums">
              Showing {filteredVehicles.length} rides • {rentalDays}d
            </span>
          </div>
        </div>
      </section>

      {/* Vehicle Grid (3-Column Desktop, 1-Column Mobile) */}
      <section aria-label="Available vehicles" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
        {filteredVehicles.map((vehicle) => {
          const status = isVehicleAvailable(vehicle, pickupDate, returnDate, location);
          const isSelected = selectedVehicleId === vehicle.id;

          return (
            <article
              key={vehicle.id}
              className={`rounded-xl bg-wf-surface overflow-hidden flex flex-col h-full transition-colors ${
                isSelected
                  ? "border-2 border-wf-accent"
                  : "border border-wf-border-subtle"
              }`}
            >
              <div className="relative aspect-video wireframe-box border-b border-dashed border-wf-border flex flex-col items-center justify-center gap-1.5 text-wf-muted">
                {vehicle.type === "scooter" ? (
                  <ScooterIcon className="w-8 h-8 text-wf-ink" />
                ) : (
                  <TukTukIcon className="w-8 h-8 text-wf-ink" />
                )}
                <span className="text-xs">
                  {vehicle.type === "scooter" ? "Scooter Wireframe" : "Tuk-Tuk Wireframe"}
                </span>

                <span
                  className={`absolute top-3 left-3 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    status.available
                      ? "border-wf-ok-border bg-wf-ok-bg text-wf-ok-text"
                      : "border-wf-warn-border bg-wf-warn-bg text-wf-warn-text"
                  }`}
                >
                  {status.available ? "Available" : status.reason}
                </span>
              </div>

              <div className="p-4 md:p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2.5">
                  <h2 className="font-display text-lg font-semibold text-wf-ink">
                    {vehicle.name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {vehicle.specs.map((spec) => (
                      <span
                        key={spec}
                        className="rounded-md border border-wf-border-subtle bg-wf-bg px-2 py-0.5 text-xs text-wf-muted"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-wf-border-subtle flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="text-xs text-wf-muted">Daily Rate</span>
                    <span className="font-display text-lg font-semibold text-wf-ink tabular-nums">
                      {formatPrice(vehicle.dailyRateLkr)}
                    </span>
                  </div>
                  {status.available ? (
                    <button
                      type="button"
                      onClick={() => setSelectedVehicleId(vehicle.id)}
                      className="rounded-lg bg-wf-accent text-wf-on-accent text-sm font-medium px-4 py-2 hover:opacity-90 transition-opacity"
                    >
                      {isSelected ? "Selected" : "Reserve Now"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="rounded-lg border border-wf-border-subtle bg-wf-bg text-wf-muted text-sm font-medium px-4 py-2 cursor-not-allowed"
                    >
                      Unavailable
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Quick Reserve Drawer (Desktop Right Slide-Over / Mobile Bottom Sheet — Only mounted when opened) */}
      {selectedVehicle && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 flex justify-end items-end md:items-stretch">
          {/* Backdrop click */}
          <button
            type="button"
            aria-label="Close quick reserve drawer"
            onClick={() => setSelectedVehicleId(null)}
            className="flex-1 cursor-default"
          />

          <aside
            aria-label="Quick Reserve Drawer"
            className="w-full md:w-[390px] bg-wf-bg border-t md:border-t-0 md:border-l border-wf-border rounded-t-2xl md:rounded-none p-5 md:p-6 shadow-2xl flex flex-col justify-between gap-5 max-h-[85vh] md:max-h-none overflow-y-auto"
          >
            <div className="flex flex-col gap-5">
              {/* Mobile drag bar */}
              <div className="w-10 h-1 rounded-full bg-wf-border mx-auto md:hidden" />

              <div className="flex items-center justify-between gap-3 pb-3 border-b border-wf-border-subtle">
                <div className="flex flex-col">
                  <span className="text-[11px] uppercase tracking-wider text-wf-muted">
                    Quick Reserve Summary
                  </span>
                  <h2 className="font-display text-lg font-semibold text-wf-ink">
                    {selectedVehicle.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedVehicleId(null)}
                  aria-label="Close drawer"
                  className="w-8 h-8 rounded-lg border border-wf-border-subtle bg-wf-surface flex items-center justify-center text-wf-ink"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-lg border border-wf-border-subtle bg-wf-surface p-3.5 flex flex-col gap-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-wf-muted">Pickup Hub</span>
                  <span className="font-medium text-wf-ink">{location}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-wf-muted">Dates</span>
                  <span className="font-medium text-wf-ink tabular-nums">
                    {pickupDate} → {returnDate}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-wf-muted">Duration</span>
                  <span className="font-medium text-wf-ink tabular-nums">{rentalDays} Days</span>
                </div>
              </div>

              <div className="rounded-lg border border-wf-border-subtle bg-wf-surface p-3.5 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-wf-muted tabular-nums">
                  <span>
                    {rentalDays} Days × {formatPrice(selectedVehicle.dailyRateLkr)}
                  </span>
                  <span className="font-medium text-wf-ink">
                    {formatPrice(rentalDays * selectedVehicle.dailyRateLkr)}
                  </span>
                </div>
                <div className="pt-2 border-t border-wf-border-subtle flex items-baseline justify-between">
                  <span className="text-sm font-medium text-wf-ink">Estimated Total</span>
                  <span className="font-display text-2xl font-bold text-wf-ink tabular-nums">
                    {formatPrice(rentalDays * selectedVehicle.dailyRateLkr)}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-wf-border-subtle flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleReserveViaWhatsApp(selectedVehicle)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-wf-whatsapp text-wf-on-whatsapp text-sm font-medium py-3 px-4 hover:opacity-90 transition-opacity"
              >
                <WhatsAppIcon className="w-4 h-4" />
                Reserve via WhatsApp
              </button>
              <span className="text-xs text-wf-muted text-center">
                No prepayment or credit card required
              </span>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

export default function RentalsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 text-sm text-wf-muted">
          Loading rentals wireframe...
        </main>
      }
    >
      <RentalsInner />
    </Suspense>
  );
}
