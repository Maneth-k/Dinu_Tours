"use client";

import React, { Suspense, useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useAppState } from "@/context/AppStateContext";
import { DESTINATIONS, type VibeId } from "@/data/destinations";
import { PACKAGES, VIBES } from "@/data/packages";
import { CarIcon, ImagePlaceholderIcon, SlidersIcon } from "@/components/ui/Icons";

function PackagesCatalogInner() {
  const searchParams = useSearchParams();
  const initialVibe = searchParams.get("vibe") as VibeId | null;
  const initialStop = searchParams.get("stop");

  const [selectedVibe, setSelectedVibe] = useState<VibeId | "all">(
    initialVibe && VIBES.some((v) => v.id === initialVibe) ? initialVibe : "all"
  );
  const [selectedStop, setSelectedStop] = useState<string>(initialStop || "all");
  const { formatPrice } = useAppState();

  const filteredPackages = useMemo(() => {
    return PACKAGES.filter((pkg) => {
      const vibeOk = selectedVibe === "all" || pkg.vibe === selectedVibe;
      const stopOk = selectedStop === "all" || pkg.stops.includes(selectedStop);
      return vibeOk && stopOk;
    });
  }, [selectedVibe, selectedStop]);

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 py-8 md:py-10 flex flex-col gap-7">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-wf-muted">
            Packages Catalog • Pre-Built &amp; Customizable
          </span>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-wf-ink">
            Curated Sri Lanka Trip Packages
          </h1>
          <p className="text-sm md:text-base text-wf-muted max-w-prose">
            Select any itinerary to open it inside the Custom Package Builder—swap hotels (or bring your own), change vehicles, and adjust stops.
          </p>
        </div>

        <Link
          href="/build-your-trip"
          className="inline-flex items-center gap-2 rounded-lg bg-wf-accent text-wf-on-accent text-sm font-medium px-4 py-2.5 hover:opacity-90 transition-opacity"
        >
          <SlidersIcon className="w-4 h-4" />
          Build from Scratch
        </Link>
      </div>

      {/* Filter Bar */}
      <section
        aria-label="Filter packages"
        className="rounded-xl border border-wf-border-subtle bg-wf-surface p-4 flex flex-col gap-4"
      >
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-wf-muted">Filter by Vibe</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedVibe("all")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                selectedVibe === "all"
                  ? "border-wf-accent bg-wf-accent text-wf-on-accent"
                  : "border-wf-border-subtle bg-wf-bg text-wf-ink hover:border-wf-ink"
              }`}
            >
              All Vibes ({PACKAGES.length})
            </button>
            {VIBES.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedVibe(v.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                  selectedVibe === v.id
                    ? "border-wf-accent bg-wf-accent text-wf-on-accent"
                    : "border-wf-border-subtle bg-wf-bg text-wf-ink hover:border-wf-ink"
                }`}
              >
                {v.title}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-wf-border-subtle">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-wf-muted">Destination Stop:</span>
            <select
              aria-label="Filter by destination stop"
              value={selectedStop}
              onChange={(e) => setSelectedStop(e.target.value)}
              className="rounded-lg border border-wf-border-subtle bg-wf-bg px-3 py-1.5 text-xs font-medium text-wf-ink focus:outline-none focus:border-wf-accent"
            >
              <option value="all">All Destinations</option>
              {DESTINATIONS.filter((d) => d.id !== "colombo").map((dest) => (
                <option key={dest.id} value={dest.id}>
                  {dest.name}
                </option>
              ))}
            </select>
          </div>

          {(selectedVibe !== "all" || selectedStop !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSelectedVibe("all");
                setSelectedStop("all");
              }}
              className="text-xs font-medium text-wf-ink underline underline-offset-4"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Packages Grid */}
      {filteredPackages.length === 0 ? (
        <div className="rounded-xl border border-dashed border-wf-border bg-wf-surface p-8 text-center flex flex-col items-center gap-3">
          <p className="text-sm font-medium text-wf-ink">
            No curated packages match that exact vibe + destination combination.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedVibe("all");
                setSelectedStop("all");
              }}
              className="rounded-lg border border-wf-border bg-wf-bg px-4 py-2 text-xs font-medium text-wf-ink"
            >
              Show All Packages
            </button>
            <Link
              href={selectedStop !== "all" ? `/build-your-trip?stop=${selectedStop}` : "/build-your-trip"}
              className="rounded-lg bg-wf-accent text-wf-on-accent px-4 py-2 text-xs font-medium"
            >
              Build Custom Trip with This Stop
            </Link>
          </div>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filteredPackages.map((pkg) => {
            const stopNames = pkg.stops
              .map((id) => DESTINATIONS.find((d) => d.id === id)?.name || id)
              .join(" → ");
            return (
              <article
                key={pkg.id}
                className="rounded-xl border border-wf-border-subtle bg-wf-surface overflow-hidden flex flex-col h-full"
              >
                <div className="relative aspect-video wireframe-box border-b border-dashed border-wf-border flex flex-col items-center justify-center gap-1 text-wf-muted">
                  <ImagePlaceholderIcon className="w-7 h-7" />
                  <span className="text-xs">16:9 Image Placeholder</span>
                  <span className="absolute top-3 left-3 rounded-full border border-wf-border-subtle bg-wf-bg px-3 py-1 text-xs font-medium text-wf-ink">
                    {pkg.durationLabel}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-2.5">
                    <h2 className="font-display text-lg font-semibold text-wf-ink">
                      {pkg.title}
                    </h2>
                    <p className="text-xs text-wf-muted leading-relaxed">{pkg.summary}</p>
                    <div className="rounded-lg border border-wf-border-subtle bg-wf-bg px-3 py-2 text-xs text-wf-ink font-medium">
                      Route: {stopNames}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-wf-muted">
                      <span className="inline-flex items-center gap-1">
                        <CarIcon className="w-3.5 h-3.5 text-wf-ink" />
                        {pkg.vehicleLabel}
                      </span>
                      <span>• {pkg.stayLabel}</span>
                      <span>• {pkg.guideLabel}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-wf-border-subtle flex items-center justify-between gap-3">
                    <div className="flex flex-col">
                      <span className="text-xs text-wf-muted">Starting from</span>
                      <span className="font-display text-lg font-semibold text-wf-ink tabular-nums">
                        {formatPrice(pkg.startingLkr)}
                      </span>
                    </div>
                    <Link
                      href={`/build-your-trip?package=${pkg.id}`}
                      className="rounded-lg bg-wf-accent text-wf-on-accent text-sm font-medium px-4 py-2 hover:opacity-90 transition-opacity"
                    >
                      Customize This
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 text-sm text-wf-muted">
          Loading packages wireframe...
        </main>
      }
    >
      <PackagesCatalogInner />
    </Suspense>
  );
}
