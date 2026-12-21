"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { calculateRouteDistanceKm, DESTINATIONS } from "@/data/destinations";
import type { TravelPackage } from "@/data/packages";
import {
  ArrowRightIcon,
  CarIcon,
  CheckIcon,
  CloseIcon,
  CompassIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

interface PackageDetailDrawerProps {
  pkg: TravelPackage | null;
  formattedPrice: string;
  onClose: () => void;
  onEnquire: (pkg: TravelPackage) => void;
}

export function PackageDetailDrawer({
  pkg,
  formattedPrice,
  onClose,
  onEnquire,
}: PackageDetailDrawerProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("packagesPage");
  const tMap = useTranslations("islandMap");

  useEffect(() => {
    if (!pkg) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [pkg, onClose]);

  if (!pkg) return null;

  const isRussian = locale === "ru";
  const approxKm = calculateRouteDistanceKm(pkg.stops);
  const specialLabel = pkg.specialBadgeKey
    ? tMap(`specialBadges.${pkg.specialBadgeKey}`)
    : null;

  const resolvedStops = pkg.stops.map((id) => {
    const dest = DESTINATIONS.find((d) => d.id === id);
    return {
      id,
      name: dest?.name ?? id,
      landmark: dest?.landmark ?? "",
      region: dest?.region ?? "",
      bestSeason: dest?.bestSeason ?? "",
    };
  });

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0D261C]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-package-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl h-full bg-[#FFFDFC] text-[#0D261C] shadow-2xl border-l border-[#D4C4A8] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Photographic Banner */}
          <div className="relative h-64 sm:h-72 w-full bg-[#0D261C]">
            <Image
              src={pkg.image}
              alt={pkg.imageAlt}
              fill
              sizes="(max-width: 768px) 100vw, 672px"
              className={`object-cover ${pkg.imageClass ?? "object-center"}`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(13, 38, 28, 0.45) 0%, rgba(13, 38, 28, 0.16) 40%, rgba(13, 38, 28, 0.94) 100%)",
              }}
            />

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label={t("drawer.close")}
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#0D261C]/80 hover:bg-[#0D261C] border border-[#EFE6D5]/25 text-[#F7F1E5] flex items-center justify-center transition-colors cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>

            {/* Title Stack over Scrim */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-6 flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-[#FFFDFC]/95 px-3 py-1 text-xs font-semibold text-[#0D261C] tabular-nums">
                  {pkg.durationLabel}
                </span>
                {specialLabel && (
                  <span className="inline-flex items-center rounded-full bg-[#D4A017] px-3 py-1 text-xs font-bold text-[#0D261C]">
                    {specialLabel}
                  </span>
                )}
                <span className="inline-flex items-center rounded-full bg-[#0D261C]/75 border border-[#EFE6D5]/20 px-3 py-1 text-xs font-medium text-[#EFE6D5]">
                  {t(`vibeLabels.${pkg.vibe}`)}
                </span>
              </div>
              <h2
                id="drawer-package-title"
                className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F7F1E5] leading-tight"
              >
                {pkg.title}
              </h2>
            </div>
          </div>

          {/* Drawer Body */}
          <div className="p-6 flex flex-col gap-7">
            {/* Overview + Key Specs Grid */}
            <div className="flex flex-col gap-4">
              <p className="text-sm sm:text-[15px] text-[#465C50] leading-relaxed">
                {pkg.summary}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/70 p-3">
                  <span className="block text-[11px] font-medium text-[#465C50]">
                    {t("compareFields.vehicle")}
                  </span>
                  <span className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#0D261C]">
                    <CarIcon className="w-3.5 h-3.5 text-[#A0762A] shrink-0" />
                    <span className="truncate">{pkg.vehicleLabel}</span>
                  </span>
                </div>

                <div className="rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/70 p-3">
                  <span className="block text-[11px] font-medium text-[#465C50]">
                    {t("compareFields.groupSize")}
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-[#0D261C] tabular-nums">
                    {pkg.paxRange}
                  </span>
                </div>

                <div className="rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/70 p-3">
                  <span className="block text-[11px] font-medium text-[#465C50]">
                    {t("paceLabel")}
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-[#0D261C]">
                    {t(`paces.${pkg.pace}`)}
                  </span>
                </div>

                <div className="rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/70 p-3">
                  <span className="block text-[11px] font-medium text-[#465C50]">
                    {t("bestSeason")}
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-[#0D261C]">
                    {pkg.bestMonths}
                  </span>
                </div>
              </div>
            </div>

            {/* Route Timeline */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[#0D261C]">
                  {t("drawer.routeTimeline")}
                </h3>
                <span className="text-xs font-medium text-[#465C50] tabular-nums">
                  {t("stopsCount", { count: resolvedStops.length })} · {t("kmApprox", { km: approxKm })}
                </span>
              </div>

              <div className="rounded-2xl border border-[#D4C4A8]/80 bg-[#FFFDFC] divide-y divide-[#D4C4A8]/50">
                {resolvedStops.map((stop, idx) => (
                  <div
                    key={`${pkg.id}-stop-${stop.id}-${idx}`}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-full text-[11px] font-bold tabular-nums flex items-center justify-center shrink-0 ${
                          idx === 0 || idx === resolvedStops.length - 1
                            ? "bg-[#D4A017] text-[#0D261C]"
                            : "bg-[#0D261C] text-[#F7F1E5]"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <span className="block text-sm font-semibold text-[#0D261C] truncate">
                          {stop.name}
                        </span>
                        {stop.landmark && (
                          <span className="block text-xs text-[#465C50] truncate">
                            {stop.landmark}
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      href={`/map?stop=${stop.id}`}
                      onClick={onClose}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D4C4A8] hover:border-[#0D261C] px-2.5 py-1 text-[11px] font-semibold text-[#0D261C] transition-colors shrink-0"
                    >
                      <CompassIcon className="w-3 h-3 text-[#A0762A]" />
                      <span>{t("drawer.viewOnMap")}</span>
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            {/* Sample Day-by-Day Rhythm */}
            <section className="flex flex-col gap-3">
              <h3 className="font-display text-base font-bold text-[#0D261C]">
                {t("drawer.dayByDay")}
              </h3>
              <ol className="flex flex-col gap-2.5">
                {pkg.dayPlan.map((step) => (
                  <li
                    key={`${pkg.id}-${step.day}`}
                    className="rounded-2xl bg-[#F7F1E5]/55 border border-[#D4C4A8]/65 p-4 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4"
                  >
                    <span className="inline-flex self-start rounded-full bg-[#0D261C] text-[#E09F3E] px-2.5 py-1 text-[11px] font-bold tabular-nums shrink-0">
                      {step.day}
                    </span>
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="font-display text-sm font-bold text-[#0D261C]">
                        {step.title}
                      </span>
                      <p className="text-xs sm:text-[13px] text-[#465C50] leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Highlights & Inclusions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#D4C4A8]/80 bg-[#FFFDFC] p-4 flex flex-col gap-2.5">
                <h3 className="font-display text-sm font-bold text-[#0D261C]">
                  {t("drawer.highlights")}
                </h3>
                <ul className="flex flex-col gap-2">
                  {pkg.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-[#465C50] leading-snug"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#D4A017] shrink-0 mt-1.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#D4C4A8]/80 bg-[#FFFDFC] p-4 flex flex-col gap-2.5">
                <h3 className="font-display text-sm font-bold text-[#0D261C]">
                  {t("drawer.included")}
                </h3>
                <ul className="flex flex-col gap-2">
                  {pkg.inclusions.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-[#465C50] leading-snug"
                    >
                      <CheckIcon className="w-3.5 h-3.5 text-[#16A34A] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Flexible Reassurance Note */}
            <div className="rounded-2xl bg-[#0D261C] text-[#F7F1E5] p-4 text-xs sm:text-[13px] leading-relaxed border border-[#EFE6D5]/12">
              {t("drawer.flexibleNote")}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="border-t border-[#D4C4A8] bg-[#FFFDFC] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-[#465C50]">
              {t("startingFrom")}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-xl font-extrabold text-[#0D261C] tabular-nums">
                {formattedPrice}
              </span>
              <span className="text-xs text-[#465C50]">{t("perTrip")}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onEnquire(pkg)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              {isRussian ? (
                <TelegramIcon className="w-4 h-4" />
              ) : (
                <WhatsAppIcon className="w-4 h-4" />
              )}
              <span>
                {isRussian ? t("drawer.enquireTelegramCta") : t("drawer.enquireCta")}
              </span>
            </button>

            <Link
              href={`/build-your-trip?package=${pkg.id}`}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5] px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>{t("drawer.customizeCta")}</span>
              <ArrowRightIcon className="w-4 h-4 text-[#E09F3E]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
