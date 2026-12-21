"use client";

import React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { calculateRouteDistanceKm, DESTINATIONS } from "@/data/destinations";
import type { TravelPackage } from "@/data/packages";
import { ArrowRightIcon, CarIcon, CheckIcon } from "@/components/ui/Icons";

interface PackageCardProps {
  pkg: TravelPackage;
  formattedPrice: string;
  isComparing: boolean;
  compareDisabled: boolean;
  onToggleCompare: (pkgId: string) => void;
  onPreview: (pkg: TravelPackage) => void;
  onEnquire: (pkg: TravelPackage) => void;
}

function ClockIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </svg>
  );
}

function BedIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7" />
      <path d="M3 14h18" />
      <path d="M7 9V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

function CompassSmallIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" />
    </svg>
  );
}

function LayersIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="12 3 21 8 12 13 3 8 12 3" />
      <polyline points="3 12.5 12 17.5 21 12.5" />
      <polyline points="3 17 12 22 21 17" />
    </svg>
  );
}

export function PackageCard({
  pkg,
  formattedPrice,
  isComparing,
  compareDisabled,
  onToggleCompare,
  onPreview,
  onEnquire,
}: PackageCardProps) {
  const t = useTranslations("packagesPage");
  const tMap = useTranslations("islandMap");

  const stopNames = pkg.stops.map((id) => {
    const dest = DESTINATIONS.find((d) => d.id === id);
    return dest ? dest.name : id;
  });

  const approxKm = calculateRouteDistanceKm(pkg.stops);
  const specialLabel = pkg.specialBadgeKey
    ? tMap(`specialBadges.${pkg.specialBadgeKey}`)
    : null;
  const vibeLabel = t(`vibeLabels.${pkg.vibe}`);

  return (
    <article className="group flex flex-col h-full rounded-[24px] bg-[#FFFDFC] border border-[#D4C4A8]/85 shadow-[0_12px_32px_rgba(13,38,28,0.06)] hover:border-[#0D261C]/35 hover:shadow-[0_20px_46px_rgba(13,38,28,0.12)] transition-[border-color,box-shadow] duration-300 overflow-hidden">
      {/* Photographic Header */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0D261C]">
        <button
          type="button"
          onClick={() => onPreview(pkg)}
          aria-label={`${t("previewItinerary")}: ${pkg.title}`}
          className="relative block w-full h-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D4A017]"
        >
          <Image
            src={pkg.image}
            alt={pkg.imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className={`object-cover ${pkg.imageClass ?? "object-center"} transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]`}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(13, 38, 28, 0.36) 0%, rgba(13, 38, 28, 0.06) 44%, rgba(13, 38, 28, 0.84) 100%)",
            }}
          />
        </button>

        {/* Top Row: Duration Pill + Special Offer Badge */}
        <div className="pointer-events-none absolute top-3.5 inset-x-3.5 z-10 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDFC]/95 backdrop-blur-sm px-3 py-1.5 text-xs font-semibold text-[#0D261C] shadow-sm tabular-nums">
            <ClockIcon className="w-3.5 h-3.5 text-[#A0762A]" />
            <span>{pkg.durationLabel}</span>
          </span>

          {specialLabel && (
            <span className="inline-flex items-center rounded-full bg-[#D4A017] px-3 py-1.5 text-[11px] font-bold text-[#0D261C] shadow-sm">
              {specialLabel}
            </span>
          )}
        </div>

        {/* Bottom Overlay: Vibe + Compare Toggle */}
        <div className="absolute bottom-3 inset-x-3.5 z-10 flex items-end justify-between gap-2">
          <div className="pointer-events-none flex flex-col gap-0.5 min-w-0">
            <span className="text-[11px] font-semibold text-[#E09F3E] truncate">
              {vibeLabel}
            </span>
            <span className="text-[11px] font-medium text-[#EFE6D5]/90 tabular-nums">
              {t("stopsCount", { count: pkg.stops.length })} · {t("kmApprox", { km: approxKm })}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleCompare(pkg.id)}
            disabled={compareDisabled && !isComparing}
            aria-pressed={isComparing}
            title={compareDisabled && !isComparing ? t("compareLimitHint") : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold backdrop-blur-md border transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A017] ${
              isComparing
                ? "bg-[#D4A017] border-[#D4A017] text-[#0D261C]"
                : compareDisabled
                  ? "bg-[#0D261C]/50 border-[#EFE6D5]/15 text-[#C8D3CD]/60 cursor-not-allowed"
                  : "bg-[#0D261C]/75 hover:bg-[#0D261C] border-[#EFE6D5]/25 text-[#F7F1E5]"
            }`}
          >
            {isComparing ? (
              <CheckIcon className="w-3 h-3" />
            ) : (
              <LayersIcon className="w-3 h-3 text-[#E09F3E]" />
            )}
            <span>{isComparing ? t("compareAdded") : t("compareAdd")}</span>
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-3.5">
          {/* Title + Summary */}
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => onPreview(pkg)}
              className="text-left group/title focus:outline-none focus-visible:underline"
            >
              <h2 className="font-display text-lg sm:text-[19px] font-bold tracking-tight text-[#0D261C] group-hover/title:text-[#A0762A] transition-colors leading-snug">
                {pkg.title}
              </h2>
            </button>
            <p className="text-xs sm:text-[13px] text-[#465C50] leading-relaxed line-clamp-2">
              {pkg.summary}
            </p>
          </div>

          {/* Signature Route Trail */}
          <div className="rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/65 px-3.5 py-2.5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-[#7A4E00]">{t("routeLabel")}</span>
              <span className="text-[#465C50] font-medium">{pkg.bestMonths}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-medium text-[#0D261C]">
              {stopNames.map((stop, idx) => (
                <React.Fragment key={`${pkg.id}-${stop}-${idx}`}>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        idx === 0 || idx === stopNames.length - 1
                          ? "bg-[#D4A017]"
                          : "bg-[#0D261C]/35"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{stop}</span>
                  </span>
                  {idx < stopNames.length - 1 && (
                    <span className="text-[#A0762A]/70 select-none" aria-hidden="true">
                      →
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Clean Spec Grid */}
          <div className="grid grid-cols-3 gap-2 pt-0.5 text-[11px] text-[#465C50]">
            <div className="flex items-center gap-1.5 min-w-0">
              <CarIcon className="w-3.5 h-3.5 text-[#A0762A] shrink-0" />
              <span className="truncate font-medium text-[#0D261C]">{pkg.vehicleLabel}</span>
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <BedIcon className="w-3.5 h-3.5 text-[#A0762A] shrink-0" />
              <span className="truncate font-medium text-[#0D261C]">{pkg.stayLabel}</span>
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <CompassSmallIcon className="w-3.5 h-3.5 text-[#A0762A] shrink-0" />
              <span className="truncate font-medium text-[#0D261C]">{pkg.guideLabel}</span>
            </div>
          </div>
        </div>

        {/* Footer: Price + Actions */}
        <div className="pt-4 border-t border-[#D4C4A8]/65 flex flex-col gap-3">
          <div className="flex items-end justify-between gap-2">
            <div className="flex flex-col">
              <span className="text-[11px] font-medium text-[#465C50]">
                {t("startingFrom")}
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="font-display text-xl font-bold text-[#0D261C] tabular-nums">
                  {formattedPrice}
                </span>
                <span className="text-[11px] font-medium text-[#465C50]">
                  {t("perTrip")}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onPreview(pkg)}
              className="text-xs font-semibold text-[#0D261C] hover:text-[#A0762A] underline underline-offset-4 decoration-[#D4C4A8] hover:decoration-[#A0762A] transition-colors cursor-pointer py-1"
            >
              {t("previewItinerary")}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onEnquire(pkg)}
              className="inline-flex items-center justify-center rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] hover:bg-[#EFE6D5]/60 px-3.5 py-2.5 text-xs font-semibold text-[#0D261C] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t("enquire")}
            </button>

            <Link
              href={`/build-your-trip?package=${pkg.id}`}
              className="group/cta inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0D261C] hover:bg-[#15382A] px-3.5 py-2.5 text-xs font-semibold text-[#F7F1E5] transition-colors whitespace-nowrap"
            >
              <span>{t("customize")}</span>
              <ArrowRightIcon className="w-3.5 h-3.5 text-[#E09F3E] transition-transform duration-200 group-hover/cta:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
