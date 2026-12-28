"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { CurrencyCode } from "@/data/destinations";
import { useAppState } from "@/context/AppStateContext";
import { useCatalog } from "@/context/CatalogContext";
import {
  isVehicleAvailable,
  type RentalVehicle,
  type RentalVehicleType,
} from "@/data/rentals";
import { RentalQuickReserveDrawer } from "@/components/rentals/RentalQuickReserveDrawer";
import {
  ArrowRightIcon,
  CheckIcon,
  Rotate3dIcon,
  ScooterIcon,
  SlidersIcon,
  TukTukIcon,
} from "@/components/ui/Icons";

const CURRENCIES: CurrencyCode[] = ["USD", "EUR", "LKR"];
const QUICK_DAYS = [3, 5, 7] as const;

function addDaysIso(startIso: string, days: number): string {
  const d = new Date(startIso);
  if (Number.isNaN(d.getTime())) return "2026-12-19";
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function RentalsPageClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("rentalsPage");
  const searchParams = useSearchParams();

  const initialType = searchParams.get("type");
  const defaultType: RentalVehicleType | "all" =
    initialType === "scooter" || initialType === "tuk" ? initialType : "all";

  const { currency, setCurrency, formatPrice, openConversionModal } = useAppState();
  const { rentalInventory, rentalLocations } = useCatalog();
  const isRussian = locale === "ru";

  const [pickupDate, setPickupDate] = useState("2026-12-15");
  const [returnDate, setReturnDate] = useState("2026-12-19");
  const [location, setLocation] = useState("Colombo");
  const [vehicleType, setVehicleType] = useState<RentalVehicleType | "all">(defaultType);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  const { rentalDays, dateInvalid } = useMemo(() => {
    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const invalid = Number.isNaN(diff) || diff <= 0;
    return { rentalDays: invalid ? 1 : diff, dateInvalid: invalid };
  }, [pickupDate, returnDate]);

  const evaluatedVehicles = useMemo(() => {
    return rentalInventory.filter(
      (v) => vehicleType === "all" || v.type === vehicleType,
    ).map((vehicle) => ({
      vehicle,
      status: isVehicleAvailable(vehicle, pickupDate, returnDate, location),
    }));
  }, [rentalInventory, vehicleType, pickupDate, returnDate, location]);

  const availableCount = useMemo(
    () => evaluatedVehicles.filter((item) => item.status.available).length,
    [evaluatedVehicles],
  );

  const displayedVehicles = useMemo(() => {
    const list = availableOnly
      ? evaluatedVehicles.filter((item) => item.status.available)
      : evaluatedVehicles;
    return [...list].sort(
      (a, b) => Number(b.status.available) - Number(a.status.available),
    );
  }, [evaluatedVehicles, availableOnly]);

  const selectedVehicle: RentalVehicle | null = useMemo(
    () => rentalInventory.find((v) => v.id === selectedVehicleId) ?? null,
    [rentalInventory, selectedVehicleId],
  );

  const handleReserve = (vehicle: RentalVehicle) => {
    const total = rentalDays * vehicle.dailyRateLkr;
    const totalFormatted = formatPrice(total);
    openConversionModal({
      channel: isRussian ? "telegram" : "whatsapp",
      title: t("modal.title", { vehicle: vehicle.name }),
      lines: [
        { label: t("modal.vehicle"), value: vehicle.name },
        { label: t("modal.hub"), value: location },
        {
          label: t("modal.dates"),
          value: `${pickupDate} → ${returnDate} (${rentalDays}d)`,
        },
        { label: t("modal.dailyRate"), value: formatPrice(vehicle.dailyRateLkr) },
      ],
      totalLabel: `${totalFormatted} (${currency})`,
      messagePreview: t("modal.message", {
        vehicle: vehicle.name,
        hub: location,
        start: pickupDate,
        end: returnDate,
        days: rentalDays,
        total: totalFormatted,
      }),
    });
  };

  const includedItems = [
    {
      id: "helmets",
      title: t("included.c1Title"),
      desc: t("included.c1Desc"),
      icon: (
        <svg
          className="w-5 h-5 text-[#A0762A]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 14a8 8 0 0 1 16 0v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2Z" />
          <path d="M12 14h8" />
        </svg>
      ),
    },
    {
      id: "insurance",
      title: t("included.c2Title"),
      desc: t("included.c2Desc"),
      icon: (
        <svg
          className="w-5 h-5 text-[#A0762A]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3l7 3v5c0 4.8-3 8.6-7 10-4-1.4-7-5.2-7-10V6l7-3Z" />
          <polyline points="9.2 12.2 11.2 14.2 15.2 10.2" />
        </svg>
      ),
    },
    {
      id: "permit",
      title: t("included.c3Title"),
      desc: t("included.c3Desc"),
      icon: (
        <svg
          className="w-5 h-5 text-[#A0762A]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="8.5" cy="11.5" r="2" />
          <line x1="13" y1="10" x2="18" y2="10" />
          <line x1="13" y1="14" x2="17" y2="14" />
        </svg>
      ),
    },
    {
      id: "hubs",
      title: t("included.c4Title"),
      desc: t("included.c4Desc"),
      icon: (
        <svg
          className="w-5 h-5 text-[#A0762A]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
          <circle cx="12" cy="10" r="2.2" />
        </svg>
      ),
    },
  ];

  return (
    <main className="flex-1 w-full pb-12">
      {/* EDITORIAL HERO + DOCKED LIVE AVAILABILITY DECK */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-5 md:pt-7 pb-5">
        <div className="relative overflow-hidden rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#0D261C]/15 shadow-[0_24px_60px_rgba(13,38,28,0.18)]">
          {/* Scenic Backdrop */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg"
              alt="Palm headland overlooking turquoise ocean waves in southern Sri Lanka"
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
                  "linear-gradient(96deg, rgba(13, 38, 28, 0.94) 0%, rgba(13, 38, 28, 0.80) 56%, rgba(13, 38, 28, 0.44) 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(13, 38, 28, 0.34) 0%, rgba(13, 38, 28, 0.16) 45%, rgba(13, 38, 28, 0.94) 100%)",
              }}
            />
          </div>

          <div className="relative z-10 px-6 sm:px-8 lg:px-10 pt-8 sm:pt-10 pb-7 flex flex-col lg:flex-row lg:items-end justify-between gap-7">
            <div className="max-w-2xl flex flex-col items-start gap-3.5">
              <div className="inline-flex items-center gap-2">
                <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#E09F3E]">
                  {t("eyebrow")}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.05] text-[#F7F1E5]">
                {t("headingLead")}{" "}
                <span className="text-[#E09F3E]">{t("headingAccent")}</span>
              </h1>

              <p className="text-sm sm:text-base text-[#EFE6D5]/90 leading-relaxed max-w-xl text-pretty">
                {t("subtitle")}
              </p>

              <Link
                href="/fleet?vehicle=scooter"
                className="inline-flex items-center gap-2 rounded-full bg-[#0D261C]/80 hover:bg-[#15382A] backdrop-blur-md border border-[#EFE6D5]/25 text-[#F7F1E5] px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap mt-1"
              >
                <Rotate3dIcon className="w-3.5 h-3.5 text-[#E09F3E]" />
                <span>{t("inspectFleet")}</span>
              </Link>
            </div>

            {/* Quiet Hero Metrics */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:w-[400px] shrink-0">
              <div className="rounded-2xl bg-[#15382A]/85 backdrop-blur-md border border-[#EFE6D5]/14 px-3.5 py-3.5 flex flex-col justify-center">
                <span className="font-display font-bold text-base sm:text-lg text-[#E09F3E] leading-tight">
                  {t("heroStats.hubsValue")}
                </span>
                <span className="mt-1 text-[11px] text-[#C8D3CD] leading-snug">
                  {t("heroStats.hubsLabel")}
                </span>
              </div>
              <div className="rounded-2xl bg-[#15382A]/85 backdrop-blur-md border border-[#EFE6D5]/14 px-3.5 py-3.5 flex flex-col justify-center">
                <span className="font-display font-bold text-base sm:text-lg text-[#E09F3E] leading-tight">
                  {t("heroStats.gearValue")}
                </span>
                <span className="mt-1 text-[11px] text-[#C8D3CD] leading-snug">
                  {t("heroStats.gearLabel")}
                </span>
              </div>
              <div className="rounded-2xl bg-[#15382A]/85 backdrop-blur-md border border-[#EFE6D5]/14 px-3.5 py-3.5 flex flex-col justify-center">
                <span className="font-display font-bold text-base sm:text-lg text-[#E09F3E] leading-tight">
                  {t("heroStats.depositValue")}
                </span>
                <span className="mt-1 text-[11px] text-[#C8D3CD] leading-snug">
                  {t("heroStats.depositLabel")}
                </span>
              </div>
            </div>
          </div>

          {/* Docked Warm-White Live Availability Filter Deck */}
          <div className="relative z-10 px-3 sm:px-5 pb-3 sm:pb-5">
            <div className="rounded-[20px] bg-[#FFFDFC] text-[#0D261C] border border-[#D4C4A8]/90 shadow-[0_14px_34px_rgba(13,38,28,0.28)] p-3.5 sm:p-4 flex flex-col gap-3">
              {/* Mobile Compact Summary Header */}
              <div className="flex lg:hidden items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <SlidersIcon className="w-4 h-4 text-[#A0762A] shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold text-[#0D261C] truncate tabular-nums">
                    {location} · {rentalDays}d ({pickupDate.slice(5)} → {returnDate.slice(5)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen((prev) => !prev)}
                  className="rounded-full border border-[#D4C4A8] bg-[#F7F1E5] px-3 py-1 text-xs font-semibold text-[#0D261C] shrink-0 cursor-pointer"
                >
                  {mobileFilterOpen ? t("hideFilters") : t("editFilters")}
                </button>
              </div>

              {/* Filter Grid */}
              <div
                className={`${
                  mobileFilterOpen ? "grid" : "hidden"
                } lg:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end pt-2 lg:pt-0 border-t lg:border-t-0 border-[#D4C4A8]/60`}
              >
                <div className="lg:col-span-2 flex flex-col gap-1">
                  <label
                    htmlFor="rentals-pickup-date"
                    className="text-[11px] font-semibold text-[#465C50]"
                  >
                    {t("pickupDate")}
                  </label>
                  <input
                    id="rentals-pickup-date"
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full rounded-xl border border-[#D4C4A8] bg-[#F7F1E5]/45 px-2.5 py-2 text-xs font-medium text-[#0D261C] tabular-nums focus:outline-none focus:border-[#0D261C] focus:bg-[#FFFDFC]"
                  />
                </div>

                <div className="lg:col-span-2 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-1">
                    <label
                      htmlFor="rentals-return-date"
                      className="text-[11px] font-semibold text-[#465C50]"
                    >
                      {t("returnDate")}
                    </label>
                    <div className="inline-flex items-center gap-1">
                      {QUICK_DAYS.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setReturnDate(addDaysIso(pickupDate, d))}
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums transition-colors cursor-pointer ${
                            !dateInvalid && rentalDays === d
                              ? "bg-[#0D261C] text-[#E09F3E]"
                              : "bg-[#EFE6D5] text-[#465C50] hover:text-[#0D261C]"
                          }`}
                        >
                          {t("quickDays", { days: d })}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="rentals-return-date"
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full rounded-xl border border-[#D4C4A8] bg-[#F7F1E5]/45 px-2.5 py-2 text-xs font-medium text-[#0D261C] tabular-nums focus:outline-none focus:border-[#0D261C] focus:bg-[#FFFDFC]"
                  />
                </div>

                <div className="lg:col-span-2 flex flex-col gap-1">
                  <label
                    htmlFor="rentals-pickup-hub"
                    className="text-[11px] font-semibold text-[#465C50]"
                  >
                    {t("pickupHub")}
                  </label>
                  <select
                    id="rentals-pickup-hub"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-xl border border-[#D4C4A8] bg-[#F7F1E5]/45 px-3 py-2 text-xs font-semibold text-[#0D261C] focus:outline-none focus:border-[#0D261C] focus:bg-[#FFFDFC] cursor-pointer"
                  >
                    {rentalLocations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-[#465C50]">
                    {t("vehicleType")}
                  </span>
                  <div
                    role="group"
                    aria-label={t("vehicleType")}
                    className="grid grid-cols-3 rounded-full border border-[#D4C4A8] bg-[#F7F1E5]/60 p-0.5"
                  >
                    {(["all", "scooter", "tuk"] as const).map((tab) => {
                      const active = vehicleType === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setVehicleType(tab)}
                          className={`rounded-full py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? "bg-[#0D261C] text-[#F7F1E5]"
                              : "text-[#465C50] hover:text-[#0D261C]"
                          }`}
                        >
                          {t(`types.${tab}`)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-2 flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-[#465C50]">
                    {t("currencyLabel")}
                  </span>
                  <div
                    role="group"
                    aria-label={t("currencyLabel")}
                    className="grid grid-cols-3 rounded-full border border-[#D4C4A8] bg-[#F7F1E5]/60 p-0.5"
                  >
                    {CURRENCIES.map((code) => {
                      const active = currency === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setCurrency(code)}
                          className={`rounded-full py-1.5 text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                            active
                              ? "bg-[#0D261C] text-[#F7F1E5]"
                              : "text-[#465C50] hover:text-[#0D261C]"
                          }`}
                        >
                          {code}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {dateInvalid && (
                <p className="text-xs font-medium text-wf-warn-text">
                  {t("dateWarning")}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* AVAILABILITY SUMMARY + RENTAL CARDS GRID */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-2 pb-12 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4C4A8]/70">
          <span className="text-xs sm:text-sm font-semibold text-[#0D261C] tabular-nums">
            {t("availableSummary", {
              available: availableCount,
              total: evaluatedVehicles.length,
              hub: location,
              days: rentalDays,
            })}
          </span>

          <button
            type="button"
            onClick={() => setAvailableOnly((prev) => !prev)}
            aria-pressed={availableOnly}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              availableOnly
                ? "bg-[#0D261C] border-[#0D261C] text-[#F7F1E5]"
                : "bg-[#FFFDFC] border-[#D4C4A8] text-[#0D261C] hover:border-[#0D261C]"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                availableOnly ? "bg-[#4ADE80]" : "bg-[#16A34A]"
              }`}
              aria-hidden="true"
            />
            <span>{t("availableOnlyToggle")}</span>
          </button>
        </div>

        {displayedVehicles.length === 0 ? (
          <div className="rounded-[24px] border border-[#D4C4A8] bg-[#FFFDFC] p-10 text-center flex flex-col items-center gap-3">
            <h2 className="font-display text-lg font-bold text-[#0D261C]">
              {t("emptyTitle")}
            </h2>
            <p className="text-xs sm:text-sm text-[#465C50] max-w-md">
              {t("emptySubtitle")}
            </p>
            <button
              type="button"
              onClick={() => {
                setAvailableOnly(false);
                setVehicleType("all");
              }}
              className="mt-1 rounded-full bg-[#0D261C] text-[#F7F1E5] px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              {t("showAllRides")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {displayedVehicles.map(({ vehicle, status }) => {
              const isSelected = selectedVehicleId === vehicle.id;
              const tripTotalLkr = rentalDays * vehicle.dailyRateLkr;
              const statusText = status.available
                ? t("statusAvailable")
                : status.reasonCode === "notInHub"
                  ? t("statusNotInHub", { hub: location })
                  : t("statusBooked");
              const fallbackHub = !status.available && status.reasonCode === "notInHub"
                ? vehicle.locations[0]
                : null;

              return (
                <article
                  key={vehicle.id}
                  className={`group flex flex-col h-full rounded-[24px] bg-[#FFFDFC] overflow-hidden transition-[border-color,box-shadow] duration-300 ${
                    isSelected
                      ? "border-2 border-[#0D261C] shadow-[0_20px_46px_rgba(13,38,28,0.14)]"
                      : "border border-[#D4C4A8]/85 shadow-[0_12px_32px_rgba(13,38,28,0.06)] hover:border-[#0D261C]/35"
                  }`}
                >
                  {/* Photographic Header */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0D261C]">
                    <Image
                      src={vehicle.image}
                      alt={vehicle.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className={`object-cover ${vehicle.imageClass ?? "object-center"} transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        status.available ? "group-hover:scale-[1.04]" : "opacity-75 grayscale-[25%]"
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(13, 38, 28, 0.36) 0%, rgba(13, 38, 28, 0.08) 44%, rgba(13, 38, 28, 0.84) 100%)",
                      }}
                    />

                    {/* Top Row: Availability Pill + Ride Type Icon Pill */}
                    <div className="absolute top-3.5 inset-x-3.5 z-10 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm backdrop-blur-sm ${
                          status.available
                            ? "bg-[#FFFDFC]/95 text-[#0D261C]"
                            : "bg-wf-warn-bg/95 text-wf-warn-text border border-wf-warn-border"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            status.available ? "bg-[#16A34A]" : "bg-[#DC2626]"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{statusText}</span>
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0D261C]/80 border border-[#EFE6D5]/20 px-2.5 py-1 text-[11px] font-semibold text-[#F7F1E5] backdrop-blur-sm">
                        {vehicle.type === "scooter" ? (
                          <ScooterIcon className="w-3.5 h-3.5 text-[#E09F3E]" />
                        ) : (
                          <TukTukIcon className="w-3.5 h-3.5 text-[#E09F3E]" />
                        )}
                        <span>{t(`types.${vehicle.type}`)}</span>
                      </span>
                    </div>

                    {/* Bottom Overlay: Engine + Transmission */}
                    <div className="absolute bottom-3 inset-x-3.5 z-10 flex items-end justify-between gap-2">
                      <span className="text-xs font-semibold text-[#EFE6D5] tabular-nums">
                        {vehicle.engine} · {vehicle.transmission}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-3">
                      <div>
                        <h2 className="font-display text-lg sm:text-[19px] font-bold text-[#0D261C] leading-snug">
                          {vehicle.name}
                        </h2>
                        <p className="text-xs text-[#465C50] mt-0.5">
                          {vehicle.bestFor}
                        </p>
                      </div>

                      {/* Included Specs Chips */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {vehicle.specs.map((spec) => (
                          <span
                            key={spec}
                            className="inline-flex items-center gap-1 rounded-full bg-[#F7F1E5] border border-[#D4C4A8]/75 px-2.5 py-0.5 text-[11px] font-medium text-[#0D261C]"
                          >
                            <CheckIcon className="w-3 h-3 text-[#A0762A]" />
                            <span>{spec}</span>
                          </span>
                        ))}
                      </div>

                      {/* Stationed Hubs */}
                      <div className="text-[11px] text-[#465C50]">
                        <span className="font-semibold text-[#7A4E00]">
                          {t("stationsLabel")}:{" "}
                        </span>
                        <span>{vehicle.locations.join(" · ")}</span>
                      </div>
                    </div>

                    {/* Footer: Daily Rate + Multi-Day Total + Action */}
                    <div className="pt-4 border-t border-[#D4C4A8]/65 flex items-end justify-between gap-3">
                      <div className="flex flex-col">
                        <span className="text-[11px] text-[#465C50] tabular-nums">
                          {t("dailyRate")}: {formatPrice(vehicle.dailyRateLkr)}
                        </span>
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                          <span className="font-display text-xl font-extrabold text-[#0D261C] tabular-nums">
                            {formatPrice(tripTotalLkr)}
                          </span>
                          <span className="text-[11px] text-[#465C50] tabular-nums">
                            / {t("tripTotalLabel", { days: rentalDays })}
                          </span>
                        </div>
                      </div>

                      {status.available ? (
                        <button
                          type="button"
                          onClick={() => setSelectedVehicleId(vehicle.id)}
                          className={`rounded-full px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                            isSelected
                              ? "bg-[#D4A017] text-[#0D261C]"
                              : "bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5]"
                          }`}
                        >
                          {isSelected ? t("selectedBtn") : t("reserveNow")}
                        </button>
                      ) : fallbackHub ? (
                        <button
                          type="button"
                          onClick={() => setLocation(fallbackHub)}
                          className="rounded-full border border-[#D4C4A8] hover:border-[#0D261C] bg-[#F7F1E5] px-3.5 py-2 text-[11px] font-semibold text-[#0D261C] transition-colors cursor-pointer shrink-0"
                        >
                          {t("switchHubHint", { hub: fallbackHub })}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="rounded-full border border-[#D4C4A8]/70 bg-[#F7F1E5]/50 text-[#465C50]/70 px-4 py-2.5 text-xs font-semibold cursor-not-allowed shrink-0"
                        >
                          {t("unavailableBtn")}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* INCLUDED WITH EVERY RENTAL STRIP */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="max-w-xl mb-7">
          <div className="inline-flex items-center gap-2 mb-2.5">
            <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#A0762A]">
              {t("included.eyebrow")}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D261C]">
            {t("included.heading")}
          </h2>
          <p className="text-sm text-[#465C50] mt-2 leading-relaxed">
            {t("included.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {includedItems.map((item) => (
            <div
              key={item.id}
              className="rounded-[20px] bg-[#FFFDFC] border border-[#D4C4A8]/80 p-5 flex flex-col gap-3 shadow-[0_8px_24px_rgba(13,38,28,0.04)]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F7F1E5] border border-[#D4C4A8]/70 flex items-center justify-center">
                {item.icon}
              </div>
              <h3 className="font-display text-base font-bold text-[#0D261C] leading-snug">
                {item.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#465C50] leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CHAUFFEUR ALTERNATIVE CLOSING BANNER */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-4 pb-6">
        <div className="rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/12 shadow-[0_22px_54px_rgba(13,38,28,0.18)] p-6 sm:p-9 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl flex flex-col gap-2.5">
            <span className="text-xs font-semibold text-[#E09F3E]">
              {t("bottomCta.eyebrow")}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-[#F7F1E5]">
              {t("bottomCta.heading")}
            </h2>
            <p className="text-xs sm:text-sm text-[#C8D3CD] leading-relaxed">
              {t("bottomCta.subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/build-your-trip"
              className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-xs sm:text-sm font-bold shadow-md transition-colors whitespace-nowrap"
            >
              <span>{t("bottomCta.primary")}</span>
              <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
                <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </Link>

            <Link
              href="/packages"
              className="inline-flex items-center gap-2 rounded-full bg-[#15382A] hover:bg-[#1B4635] border border-[#EFE6D5]/20 px-5 py-3 text-xs sm:text-sm font-semibold text-[#F7F1E5] transition-colors whitespace-nowrap"
            >
              <span>{t("bottomCta.secondary")}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* QUICK RESERVE SLIDE-OVER DRAWER */}
      <RentalQuickReserveDrawer
        vehicle={selectedVehicle}
        location={location}
        pickupDate={pickupDate}
        returnDate={returnDate}
        rentalDays={rentalDays}
        formatPrice={formatPrice}
        onClose={() => setSelectedVehicleId(null)}
        onReserve={(vehicle) => {
          setSelectedVehicleId(null);
          handleReserve(vehicle);
        }}
      />
    </main>
  );
}
