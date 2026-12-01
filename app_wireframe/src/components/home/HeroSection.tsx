"use client";

import React, { useState } from "react";
import Link from "next/link";
import { HERO_PINS } from "@/data/destinations";
import { ArrowRightIcon, CheckIcon, Rotate3dIcon, ScooterIcon, SlidersIcon } from "@/components/ui/Icons";

type HeroPinKey = keyof typeof HERO_PINS;

export function HeroSection() {
  const [selectedPin, setSelectedPin] = useState<HeroPinKey>("ella");
  const activeRoute = HERO_PINS[selectedPin];

  return (
    <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-8 md:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column (50%) */}
        <div className="lg:col-span-6 flex flex-col items-start gap-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-wf-border bg-wf-surface px-3 py-1 text-xs font-medium text-wf-muted">
            Wireframe • Custom Trips &amp; Self-Drive Rentals
          </span>

          <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-wf-ink leading-tight text-balance">
            Explore Sri Lanka, Your Way
          </h1>

          <p className="text-base text-wf-muted max-w-prose leading-relaxed text-pretty">
            Customize your own island itinerary with transparent LKR/USD pricing and verified drivers, or rent a self-drive scooter or tuk-tuk with live date availability.
          </p>

          {/* Dual CTA Group */}
          <div className="flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center gap-3 pt-1">
            <Link
              href="/build-your-trip"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-wf-accent text-wf-on-accent text-sm font-medium px-5 py-3 hover:opacity-90 transition-opacity"
            >
              <SlidersIcon className="w-4 h-4" />
              Build Custom Trip
            </Link>
            <Link
              href="/rentals"
              className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-wf-ink bg-wf-bg text-wf-ink text-sm font-medium px-5 py-3 hover:bg-wf-surface transition-colors"
            >
              <ScooterIcon className="w-4 h-4" />
              Rent a Scooter / Tuk-Tuk
            </Link>
          </div>

          {/* Wireframe Quick Meta Strip */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-wf-border-subtle w-full text-xs font-medium text-wf-muted">
            <span className="inline-flex items-center gap-1.5">
              <CheckIcon className="w-3.5 h-3.5 text-wf-accent" />
              Instant LKR Estimate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckIcon className="w-3.5 h-3.5 text-wf-accent" />
              BYO Hotel Supported
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckIcon className="w-3.5 h-3.5 text-wf-whatsapp" />
              Direct WhatsApp Confirmation
            </span>
          </div>
        </div>

        {/* Right Column (50%): Interactive 3D Map Wireframe Container */}
        <div className="lg:col-span-6">
          <div className="relative rounded-xl border border-dashed border-wf-border wireframe-box p-4 md:p-6 min-h-[380px] md:min-h-[440px] flex flex-col justify-between overflow-hidden">
            {/* Top Wireframe Bar */}
            <div className="flex items-center justify-between gap-2 z-10">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-wf-border-subtle bg-wf-bg px-3 py-1">
                <Rotate3dIcon className="w-3.5 h-3.5 text-wf-accent" />
                <span className="text-xs font-medium text-wf-ink">Interactive 3D Map Stage</span>
              </div>
              <span className="text-xs text-wf-muted">Click a pin to preview</span>
            </div>

            {/* Minimalist Wireframe Sri Lanka Map SVG + Clickable Pins */}
            <div className="relative flex-1 flex items-center justify-center my-4 min-h-[240px]">
              <svg
                viewBox="0 0 260 360"
                className="w-48 h-64 md:w-56 md:h-72"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M124 22C136 22 148 34 150 50C152 66 164 88 176 112C190 140 202 172 198 208C194 244 176 286 150 314C132 334 106 338 90 326C72 312 66 280 62 248C58 214 54 182 64 150C74 118 82 88 92 60C100 38 112 22 124 22Z"
                  fill="#FFFFFF"
                  stroke="#94A3B8"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <path
                  d="M78 222 L138 122 L128 184 L158 226 L122 314"
                  stroke="#0F172A"
                  strokeWidth="1.75"
                  strokeDasharray="4 4"
                />
              </svg>

              {(Object.keys(HERO_PINS) as HeroPinKey[]).map((key) => {
                const pin = HERO_PINS[key];
                const isSelected = selectedPin === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedPin(key)}
                    style={{ top: pin.top, left: pin.left }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-wf-accent bg-wf-accent text-wf-on-accent shadow-sm"
                        : "border-wf-border bg-wf-bg text-wf-ink hover:border-wf-ink"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isSelected ? "bg-wf-on-accent" : "bg-wf-muted"
                      }`}
                    />
                    {pin.label}
                  </button>
                );
              })}
            </div>

            {/* Floating Mini Route Preview Card */}
            <div className="z-10 rounded-xl border border-wf-border-subtle bg-wf-bg p-3.5 md:p-4 shadow-sm flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-semibold text-wf-ink truncate">
                  {activeRoute.title}
                </span>
                <span className="text-xs text-wf-muted tabular-nums">
                  {activeRoute.meta}
                </span>
              </div>
              <Link
                href={`/build-your-trip?preset=${activeRoute.presetId}`}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-wf-border bg-wf-surface px-3 py-2 text-xs font-medium text-wf-ink hover:border-wf-ink transition-colors"
              >
                Preview Route
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
