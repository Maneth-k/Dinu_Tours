"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useAppState } from "@/context/AppStateContext";
import { useCatalog } from "@/context/CatalogContext";
import {
  DESTINATIONS,
  ROUTE_PRESETS,
  type BuilderVehicleId,
  type CurrencyCode,
} from "@/data/destinations";
import { BUILDER_ADDONS, BUILDER_VEHICLES, PARTNER_HOTELS } from "@/data/fleet";
import { PACKAGES } from "@/data/packages";
import {
  calculateTripQuote,
  decodeSharedTrip,
  encodeSharedTrip,
  TIER_NIGHTLY_LKR,
  type RouteMode,
  type SharedTripConfig,
  type StayMode,
  type StayTier,
} from "@/lib/tripShare";
import { RouteMiniMap } from "@/components/builder/RouteMiniMap";
import { ShareTripModal } from "@/components/builder/ShareTripModal";
import {
  ArrowRightIcon,
  CarIcon,
  CheckIcon,
  CloseIcon,
  CompassIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

const QUICK_NIGHTS = [2, 3, 4, 5, 7] as const;
const CURRENCIES: CurrencyCode[] = ["USD", "EUR", "LKR"];

function addDaysIso(startIso: string, nights: number): string {
  const d = new Date(startIso);
  if (Number.isNaN(d.getTime())) return "2026-12-18";
  d.setDate(d.getDate() + nights);
  return d.toISOString().slice(0, 10);
}

function ShareIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
      <line x1="15.4" y1="6.5" x2="8.6" y2="10.5" />
    </svg>
  );
}

function ChevronLeftSmallIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function ChevronRightSmallIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function getPresetImage(stopIds: string[]): string {
  for (let i = stopIds.length - 1; i >= 0; i -= 1) {
    const dest = DESTINATIONS.find((d) => d.id === stopIds[i]);
    if (dest && dest.id !== "colombo") return dest.image;
  }
  return "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg";
}

export function TripBuilderClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("tripBuilder");
  const searchParams = useSearchParams();

  const tripTokenParam = searchParams.get("trip");
  const packageParam = searchParams.get("package");
  const presetParam = searchParams.get("preset");
  const vehicleParam = searchParams.get("vehicle") as BuilderVehicleId | null;
  const stopParam = searchParams.get("stop");

  const initialSharedTrip = useMemo(
    () => decodeSharedTrip(tripTokenParam),
    [tripTokenParam],
  );

  const matchedPkg =
    !initialSharedTrip && packageParam
      ? PACKAGES.find((p) => p.id === packageParam)
      : undefined;

  const matchedPreset = !initialSharedTrip
    ? presetParam
      ? ROUTE_PRESETS.find((r) => r.id === presetParam)
      : matchedPkg
        ? ROUTE_PRESETS.find((r) => r.id === matchedPkg.presetId)
        : undefined
    : undefined;

  const initialStops = initialSharedTrip
    ? initialSharedTrip.st
    : matchedPkg
      ? matchedPkg.stops
      : matchedPreset
        ? matchedPreset.stops
        : stopParam && DESTINATIONS.some((d) => d.id === stopParam)
          ? ["colombo", stopParam]
          : ["colombo", "kandy", "nuwara-eliya", "ella"];

  const initialNights = matchedPkg?.nights ?? matchedPreset?.nights ?? 3;

  const initialVehicle: BuilderVehicleId = initialSharedTrip
    ? initialSharedTrip.vh
    : vehicleParam && BUILDER_VEHICLES.some((v) => v.id === vehicleParam)
      ? vehicleParam
      : matchedPkg?.recommendedVehicle ?? matchedPreset?.recommendedVehicle ?? "kdh";

  const { currency, setCurrency, formatPrice, openConversionModal } = useAppState();
  const {
    destinations,
    routePresets,
    builderVehicles,
    partnerHotels,
    builderAddons,
    settings,
  } = useCatalog();
  const syncedSharedCurrency = useRef(false);

  const [routeMode, setRouteMode] = useState<RouteMode>(
    initialSharedTrip
      ? initialSharedTrip.rm
      : matchedPreset || matchedPkg
        ? "fixed"
        : "custom",
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    initialSharedTrip?.pr ?? matchedPreset?.id ?? "misty-ella",
  );
  const [stops, setStops] = useState<string[]>(initialStops);
  const [startDate, setStartDate] = useState<string>(
    initialSharedTrip?.sd ?? "2026-12-15",
  );
  const [endDate, setEndDate] = useState<string>(
    () => initialSharedTrip?.ed ?? addDaysIso("2026-12-15", initialNights),
  );
  const [adults, setAdults] = useState<number>(initialSharedTrip?.ad ?? 2);
  const [children, setChildren] = useState<number>(initialSharedTrip?.ch ?? 0);
  const [vehicleId, setVehicleId] = useState<BuilderVehicleId>(initialVehicle);
  const [stayMode, setStayMode] = useState<StayMode>(
    initialSharedTrip?.sm ?? "curated",
  );
  const [stayTier, setStayTier] = useState<StayTier>(
    initialSharedTrip?.tr ?? matchedPkg?.stayTier ?? "mid",
  );
  const [partnerHotelId, setPartnerHotelId] = useState<string>(
    initialSharedTrip?.ht ?? PARTNER_HOTELS[0].id,
  );
  const [checkedAddons, setCheckedAddons] = useState<Record<string, boolean>>(() => {
    if (initialSharedTrip) {
      return Object.fromEntries(
        BUILDER_ADDONS.map((a) => [a.id, initialSharedTrip.ao.includes(a.id)]),
      );
    }
    return Object.fromEntries(
      BUILDER_ADDONS.map((a) => [a.id, a.defaultChecked]),
    );
  });

  const [mobileBreakdownOpen, setMobileBreakdownOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  useEffect(() => {
    if (initialSharedTrip && !syncedSharedCurrency.current) {
      syncedSharedCurrency.current = true;
      setCurrency(initialSharedTrip.cu);
    }
  }, [initialSharedTrip, setCurrency]);

  const isRussian = locale === "ru";

  const enabledAddonIds = useMemo(
    () => builderAddons.filter((a) => checkedAddons[a.id]).map((a) => a.id),
    [builderAddons, checkedAddons],
  );

  const quote = useMemo(
    () =>
      calculateTripQuote({
        routeMode,
        selectedPresetId,
        stops,
        startDate,
        endDate,
        adults,
        children,
        vehicleId,
        stayMode,
        stayTier,
        partnerHotelId,
        enabledAddonIds,
        overrides: {
          presets: routePresets,
          vehicles: builderVehicles,
          hotels: partnerHotels,
          addons: builderAddons,
          stayTierRates: settings.stayTierRates,
        },
      }),
    [
      routeMode,
      selectedPresetId,
      stops,
      startDate,
      endDate,
      adults,
      children,
      vehicleId,
      stayMode,
      stayTier,
      partnerHotelId,
      enabledAddonIds,
      routePresets,
      builderVehicles,
      partnerHotels,
      builderAddons,
      settings.stayTierRates,
    ],
  );

  const selectedVehicle =
    builderVehicles.find((v) => v.id === vehicleId) ?? builderVehicles[1] ?? BUILDER_VEHICLES[1];
  const selectedHotel =
    partnerHotels.find((h) => h.id === partnerHotelId) ?? partnerHotels[0] ?? PARTNER_HOTELS[0];

  const capacityExceeded = quote.totalTravelers > selectedVehicle.maxPax;

  const recommendedVehicleForGroup = useMemo(() => {
    return (
      builderVehicles.find((v) => v.maxPax >= quote.totalTravelers) ??
      builderVehicles[builderVehicles.length - 1]
    );
  }, [builderVehicles, quote.totalTravelers]);

  const stopNames = useMemo(
    () => stops.map((id) => destinations.find((d) => d.id === id)?.name ?? id),
    [destinations, stops],
  );

  const currentShareConfig: SharedTripConfig = useMemo(
    () => ({
      v: 1,
      rm: routeMode,
      pr: routeMode === "fixed" ? selectedPresetId : undefined,
      st: stops,
      sd: startDate,
      ed: endDate,
      ad: adults,
      ch: children,
      vh: vehicleId,
      sm: stayMode,
      tr: stayTier,
      ht: stayMode === "partner" ? partnerHotelId : undefined,
      ao: enabledAddonIds,
      cu: currency,
    }),
    [
      routeMode,
      selectedPresetId,
      stops,
      startDate,
      endDate,
      adults,
      children,
      vehicleId,
      stayMode,
      stayTier,
      partnerHotelId,
      enabledAddonIds,
      currency,
    ],
  );

  const isModifiedFromShared = useMemo(() => {
    if (!initialSharedTrip) return false;
    const baseWithoutMeta: SharedTripConfig = {
      ...initialSharedTrip,
      tn: undefined,
      by: undefined,
      nt: undefined,
    };
    return encodeSharedTrip(currentShareConfig) !== encodeSharedTrip(baseWithoutMeta);
  }, [initialSharedTrip, currentShareConfig]);

  const resetToShared = () => {
    if (!initialSharedTrip) return;
    setRouteMode(initialSharedTrip.rm);
    if (initialSharedTrip.pr) setSelectedPresetId(initialSharedTrip.pr);
    setStops(initialSharedTrip.st);
    setStartDate(initialSharedTrip.sd);
    setEndDate(initialSharedTrip.ed);
    setAdults(initialSharedTrip.ad);
    setChildren(initialSharedTrip.ch);
    setVehicleId(initialSharedTrip.vh);
    setStayMode(initialSharedTrip.sm);
    setStayTier(initialSharedTrip.tr);
    if (initialSharedTrip.ht) setPartnerHotelId(initialSharedTrip.ht);
    setCheckedAddons(
      Object.fromEntries(
        BUILDER_ADDONS.map((a) => [a.id, initialSharedTrip.ao.includes(a.id)]),
      ),
    );
    setCurrency(initialSharedTrip.cu);
  };

  const selectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = routePresets.find((r) => r.id === presetId);
    if (!preset) return;
    setStops(preset.stops);
    setVehicleId(preset.recommendedVehicle);
    setEndDate(addDaysIso(startDate, preset.nights));
  };

  const toggleStop = (stopId: string) => {
    setStops((prev) =>
      prev.includes(stopId)
        ? prev.filter((id) => id !== stopId)
        : [...prev, stopId],
    );
  };

  const moveStop = (index: number, direction: -1 | 1) => {
    setStops((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const staySummaryText =
    stayMode === "byo"
      ? t("quote.byoDeducted")
      : stayMode === "partner"
        ? selectedHotel.name
        : `${t("step4.curatedTitle")} (${t(`step4.tiers.${stayTier}`)})`;

  const defaultShareTripName = useMemo(() => {
    if (initialSharedTrip?.tn) return initialSharedTrip.tn;
    if (matchedPkg) return matchedPkg.title;
    if (routeMode === "fixed") {
      const preset = routePresets.find((r) => r.id === selectedPresetId);
      if (preset) return `${preset.title} · ${quote.nights}N`;
    }
    const highlightStops = stopNames.filter((n) => n !== "Colombo").slice(0, 2);
    if (highlightStops.length > 0) {
      return `${highlightStops.join(" & ")} · ${quote.nights}N`;
    }
    return t("shareModal.defaultTripName");
  }, [initialSharedTrip, matchedPkg, routeMode, routePresets, selectedPresetId, quote.nights, stopNames, t]);

  const prefillLabel = matchedPkg
    ? t("prefillFromPackage", { title: matchedPkg.title })
    : matchedPreset
      ? t("prefillFromPreset", { title: matchedPreset.title })
      : vehicleParam
        ? t("prefillFromVehicle")
        : stopParam && DESTINATIONS.some((d) => d.id === stopParam)
          ? t("prefillFromStop", {
              stop: DESTINATIONS.find((d) => d.id === stopParam)?.name ?? stopParam,
            })
          : null;

  const openConfirmInquiry = (channel: "whatsapp" | "telegram" | "email") => {
    const activeAddonNames = builderAddons.filter((a) => checkedAddons[a.id]).map(
      (a) => a.label,
    );
    const groupText =
      children > 0
        ? `${adults} ${t("step2.adults")}, ${children} ${t("step2.children")}`
        : `${adults} ${t("step2.adults")}`;
    const routeText = stopNames.join(" → ") || "Custom";
    const datesText = `${startDate} → ${endDate}`;
    const totalStr = formatPrice(quote.totalEstimate);
    const perPersonStr = formatPrice(quote.perPersonLkr);

    openConversionModal({
      channel,
      title:
        channel === "telegram"
          ? t("confirmModal.telegramTitle")
          : channel === "email"
            ? t("confirmModal.emailTitle")
            : t("confirmModal.whatsappTitle"),
      lines: [
        { label: t("confirmModal.route"), value: routeText },
        {
          label: t("confirmModal.dates"),
          value: `${datesText} (${quote.nights}N)`,
        },
        { label: t("confirmModal.travelers"), value: groupText },
        {
          label: t("confirmModal.vehicle"),
          value: `${selectedVehicle.name} (${formatPrice(quote.vehicleSubtotal)})`,
        },
        {
          label: t("confirmModal.accommodation"),
          value:
            quote.staySubtotal === 0
              ? t("quote.byoDeducted")
              : `${staySummaryText} (${formatPrice(quote.staySubtotal)})`,
        },
        {
          label: t("confirmModal.addons"),
          value: activeAddonNames.length
            ? `${activeAddonNames.join(", ")} (${formatPrice(quote.addonsSubtotal)})`
            : t("confirmModal.none"),
        },
      ],
      totalLabel: `${totalStr} (${currency})`,
      messagePreview: t("confirmModal.message", {
        route: routeText,
        dates: datesText,
        nights: quote.nights,
        group: groupText,
        vehicle: selectedVehicle.name,
        stay: staySummaryText,
        addons: activeAddonNames.join(", ") || t("confirmModal.none"),
        total: totalStr,
        perPerson: perPersonStr,
      }),
    });
  };

  const stepAnchorItems = [
    {
      href: "#step-route",
      num: "01",
      label: t("stepsNav.s1"),
      meta: `${stops.length} · ${quote.distanceKm} km`,
    },
    {
      href: "#step-dates",
      num: "02",
      label: t("stepsNav.s2"),
      meta: `${quote.nights}N · ${quote.totalTravelers} pax`,
    },
    {
      href: "#step-vehicle",
      num: "03",
      label: t("stepsNav.s3"),
      meta: selectedVehicle.name,
    },
    {
      href: "#step-stay",
      num: "04",
      label: t("stepsNav.s4"),
      meta:
        stayMode === "byo"
          ? "BYO"
          : stayMode === "partner"
            ? selectedHotel.location
            : t(`step4.tiers.${stayTier}`),
    },
    {
      href: "#step-addons",
      num: "05",
      label: t("stepsNav.s5"),
      meta: `${enabledAddonIds.length} selected`,
    },
  ];

  const primaryChannel: "whatsapp" | "telegram" = isRussian ? "telegram" : "whatsapp";

  return (
    <main className="flex-1 w-full pb-32 lg:pb-16">
      {/* EDITORIAL HERO STAGE + DOCKED 5-STEP JUMP BAR */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-5 md:pt-7 pb-5">
        <div className="relative overflow-hidden rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#0D261C]/15 shadow-[0_24px_60px_rgba(13,38,28,0.18)]">
          {/* Backdrop Photo */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg"
              alt="Blue highland train crossing the Nine Arch Bridge in Ella, Sri Lanka"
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
                  "linear-gradient(96deg, rgba(13, 38, 28, 0.95) 0%, rgba(13, 38, 28, 0.80) 56%, rgba(13, 38, 28, 0.44) 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(13, 38, 28, 0.32) 0%, rgba(13, 38, 28, 0.16) 45%, rgba(13, 38, 28, 0.92) 100%)",
              }}
            />
          </div>

          <div className="relative z-10 px-6 sm:px-8 lg:px-10 pt-8 sm:pt-10 pb-7 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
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

              {prefillLabel && (
                <div className="inline-flex items-center gap-2 rounded-full bg-[#15382A]/90 border border-[#D4A017]/50 px-3.5 py-1.5 text-xs font-semibold text-[#F7F1E5]">
                  <CheckIcon className="w-3.5 h-3.5 text-[#E09F3E]" />
                  <span>{prefillLabel}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShareModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] px-5 py-2.5 text-xs sm:text-sm font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShareIcon className="w-4 h-4" />
                <span>
                  {isModifiedFromShared
                    ? t("quote.shareUpdated")
                    : t("quote.shareWithFriends")}
                </span>
              </button>

              <Link
                href="/packages"
                className="inline-flex items-center gap-2 rounded-full bg-[#0D261C]/80 hover:bg-[#15382A] backdrop-blur-md border border-[#EFE6D5]/25 text-[#F7F1E5] px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>{t("browsePackages")}</span>
              </Link>
            </div>
          </div>

          {/* Docked Warm-White 5-Step Progress Strip */}
          <div className="relative z-10 px-3 sm:px-5 pb-3 sm:pb-5">
            <nav
              aria-label="Trip builder steps"
              className="rounded-[20px] bg-[#FFFDFC] text-[#0D261C] border border-[#D4C4A8]/90 shadow-[0_14px_34px_rgba(13,38,28,0.28)] p-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5"
            >
              {stepAnchorItems.map((step) => (
                <a
                  key={step.href}
                  href={step.href}
                  className="group rounded-xl px-3 py-2 hover:bg-[#F7F1E5] transition-colors flex items-center gap-2.5 min-w-0"
                >
                  <span className="w-7 h-7 rounded-full bg-[#0D261C] text-[#E09F3E] text-[11px] font-bold tabular-nums flex items-center justify-center shrink-0">
                    {step.num}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold text-[#0D261C] group-hover:text-[#A0762A] transition-colors truncate">
                      {step.label}
                    </span>
                    <span className="block text-[11px] text-[#465C50] tabular-nums truncate">
                      {step.meta}
                    </span>
                  </span>
                </a>
              ))}
            </nav>
          </div>
        </div>
      </section>

      {/* FRIEND REVIEW BANNER (ONLY WHEN OPENED FROM ?trip=...) */}
      {initialSharedTrip && (
        <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pb-5">
          <div className="rounded-[22px] bg-[#F7F1E5] border-2 border-[#D4A017]/75 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
            <div className="flex flex-col gap-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-[#D4A017] text-[#0D261C] px-3 py-0.5 text-[11px] font-bold">
                  {t("sharedBanner.badge")}
                </span>
                {initialSharedTrip.tn && (
                  <span className="font-display text-sm sm:text-base font-bold text-[#0D261C]">
                    {initialSharedTrip.tn}
                  </span>
                )}
              </div>

              <p className="text-sm font-semibold text-[#0D261C]">
                {initialSharedTrip.by
                  ? t("sharedBanner.sharedBy", { name: initialSharedTrip.by })
                  : t("sharedBanner.sharedAnon")}
              </p>

              {initialSharedTrip.nt && (
                <p className="text-xs sm:text-sm text-[#0D261C] bg-[#FFFDFC] border border-[#D4C4A8] rounded-xl px-3.5 py-2 self-start">
                  &ldquo;{initialSharedTrip.nt}&rdquo;
                </p>
              )}

              <p className="text-xs text-[#465C50]">
                {isModifiedFromShared
                  ? t("sharedBanner.editedNotice")
                  : t("sharedBanner.reviewHint")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isModifiedFromShared && (
                <button
                  type="button"
                  onClick={resetToShared}
                  className="rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] px-4 py-2 text-xs font-semibold text-[#0D261C] transition-colors cursor-pointer"
                >
                  {t("sharedBanner.resetOriginal")}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShareModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
              >
                <ShareIcon className="w-3.5 h-3.5 text-[#E09F3E]" />
                <span>
                  {isModifiedFromShared
                    ? t("sharedBanner.shareUpdated")
                    : t("sharedBanner.shareAgain")}
                </span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* MAIN 2-COLUMN WORKSPACE (LEFT CONFIGURATOR + RIGHT STICKY QUOTE CARD) */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN: 5-STEP CONFIGURATOR */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* STEP 1: ROUTE & DESTINATIONS */}
            <section
              id="step-route"
              className="scroll-mt-24 rounded-[24px] border border-[#D4C4A8]/85 bg-[#FFFDFC] p-5 sm:p-6 shadow-[0_10px_28px_rgba(13,38,28,0.05)] flex flex-col gap-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center text-xs font-bold tabular-nums shrink-0 mt-0.5">
                    01
                  </span>
                  <div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#0D261C]">
                      {t("step1.title")}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#465C50] mt-0.5">
                      {t("step1.subtitle")}
                    </p>
                  </div>
                </div>

                {/* Mode Switcher */}
                <div
                  role="group"
                  aria-label={t("step1.title")}
                  className="inline-flex self-start rounded-full border border-[#D4C4A8] bg-[#F7F1E5]/70 p-0.5 shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => setRouteMode("fixed")}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      routeMode === "fixed"
                        ? "bg-[#0D261C] text-[#F7F1E5]"
                        : "text-[#465C50] hover:text-[#0D261C]"
                    }`}
                  >
                    {t("step1.modeFixed")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRouteMode("custom")}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      routeMode === "custom"
                        ? "bg-[#0D261C] text-[#F7F1E5]"
                        : "text-[#465C50] hover:text-[#0D261C]"
                    }`}
                  >
                    {t("step1.modeCustom")}
                  </button>
                </div>
              </div>

              {routeMode === "fixed" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {routePresets.map((preset) => {
                    const active = selectedPresetId === preset.id;
                    const thumb = getPresetImage(preset.stops);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => selectPreset(preset.id)}
                        className={`group text-left rounded-2xl p-3.5 flex items-start gap-3.5 transition-colors cursor-pointer ${
                          active
                            ? "bg-[#F7F1E5]/85 border-2 border-[#0D261C] shadow-xs"
                            : "bg-[#FFFDFC] border border-[#D4C4A8]/85 hover:border-[#0D261C]/50"
                        }`}
                      >
                        <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-[#0D261C]">
                          <Image
                            src={thumb}
                            alt={preset.title}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1 flex flex-col gap-1">
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-display text-sm font-bold text-[#0D261C] leading-snug">
                              {preset.title}
                            </span>
                            <span className="rounded-full bg-[#EFE6D5] text-[#0D261C] px-2 py-0.5 text-[10px] font-bold tabular-nums shrink-0">
                              {t("step1.nightsTag", { nights: preset.nights })} · {preset.distanceKm} km
                            </span>
                          </div>
                          <span className="text-xs text-[#465C50] leading-snug line-clamp-2">
                            {preset.summary}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-[#465C50]">
                      {t("step1.toggleHint")}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {destinations.map((dest) => {
                        const selected = stops.includes(dest.id);
                        return (
                          <button
                            key={dest.id}
                            type="button"
                            onClick={() => toggleStop(dest.id)}
                            aria-pressed={selected}
                            className={`rounded-full px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#0D261C] border-[#0D261C] text-[#F7F1E5]"
                                : "bg-[#FFFDFC] border-[#D4C4A8] text-[#0D261C] hover:border-[#0D261C]"
                            }`}
                          >
                            {selected ? (
                              <CheckIcon className="w-3.5 h-3.5 text-[#E09F3E]" />
                            ) : (
                              <span className="text-[#A0762A] font-bold">+</span>
                            )}
                            <span>{dest.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Interactive Ordered Route Strip (Reorder / Remove) */}
                  {stops.length > 0 && (
                    <div className="rounded-2xl bg-[#F7F1E5]/65 border border-[#D4C4A8]/75 p-3.5 flex flex-col gap-2.5">
                      <span className="text-xs font-semibold text-[#7A4E00] tabular-nums">
                        {t("step1.selectedOrder", { count: stops.length })}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {stops.map((stopId, idx) => {
                          const dest = destinations.find((d) => d.id === stopId);
                          const label = dest?.name ?? stopId;
                          return (
                            <div
                              key={`${stopId}-${idx}`}
                              className="inline-flex items-center gap-1 rounded-full bg-[#FFFDFC] border border-[#D4C4A8] pl-2.5 pr-1.5 py-1 text-xs font-semibold text-[#0D261C] shadow-2xs"
                            >
                              <span className="w-4 h-4 rounded-full bg-[#0D261C] text-[#E09F3E] text-[10px] font-bold tabular-nums flex items-center justify-center">
                                {idx + 1}
                              </span>
                              <span className="px-1">{label}</span>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveStop(idx, -1)}
                                aria-label={t("step1.moveLeft")}
                                className="w-5 h-5 rounded-full hover:bg-[#EFE6D5] disabled:opacity-30 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ChevronLeftSmallIcon className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === stops.length - 1}
                                onClick={() => moveStop(idx, 1)}
                                aria-label={t("step1.moveRight")}
                                className="w-5 h-5 rounded-full hover:bg-[#EFE6D5] disabled:opacity-30 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ChevronRightSmallIcon className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleStop(stopId)}
                                aria-label={t("step1.removeStop")}
                                className="w-5 h-5 rounded-full hover:bg-[#fee2e2] hover:text-[#991b1b] flex items-center justify-center cursor-pointer"
                              >
                                <CloseIcon className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Live Visual Mini Route Map */}
              <RouteMiniMap
                stops={stops}
                titleLabel={t("step1.miniMapTitle")}
                distanceLabel={t("step1.distanceLabel")}
                kmText={t("step1.kmUnit", { km: quote.distanceKm })}
                emptyText={t("step1.emptyRoute")}
              />
            </section>

            {/* STEP 2: DATES & TRAVELERS */}
            <section
              id="step-dates"
              className="scroll-mt-24 rounded-[24px] border border-[#D4C4A8]/85 bg-[#FFFDFC] p-5 sm:p-6 shadow-[0_10px_28px_rgba(13,38,28,0.05)] flex flex-col gap-5"
            >
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center text-xs font-bold tabular-nums shrink-0 mt-0.5">
                  02
                </span>
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#0D261C]">
                    {t("step2.title")}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#465C50] mt-0.5">
                    {t("step2.subtitle")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Dates Block */}
                <div className="rounded-2xl bg-[#F7F1E5]/55 border border-[#D4C4A8]/70 p-4 flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="builder-start-date"
                        className="text-xs font-semibold text-[#0D261C]"
                      >
                        {t("step2.startDate")}
                      </label>
                      <input
                        id="builder-start-date"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="rounded-xl border border-[#D4C4A8] bg-[#FFFDFC] px-3 py-2 text-xs sm:text-sm text-[#0D261C] tabular-nums focus:outline-none focus:border-[#0D261C]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="builder-end-date"
                        className="text-xs font-semibold text-[#0D261C]"
                      >
                        {t("step2.endDate")}
                      </label>
                      <input
                        id="builder-end-date"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="rounded-xl border border-[#D4C4A8] bg-[#FFFDFC] px-3 py-2 text-xs sm:text-sm text-[#0D261C] tabular-nums focus:outline-none focus:border-[#0D261C]"
                      />
                    </div>
                  </div>

                  {/* Quick Nights Pills */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] font-semibold text-[#465C50]">
                      {t("step2.quickNights")} ·{" "}
                      <span className="text-[#0D261C]">
                        {t("step2.nightsLabel", { nights: quote.nights })}
                      </span>
                    </span>
                    <div className="flex items-center gap-1">
                      {QUICK_NIGHTS.map((n) => {
                        const active = !quote.dateInvalid && quote.nights === n;
                        return (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setEndDate(addDaysIso(startDate, n))}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums border transition-colors cursor-pointer ${
                              active
                                ? "bg-[#0D261C] border-[#0D261C] text-[#F7F1E5]"
                                : "bg-[#FFFDFC] border-[#D4C4A8] text-[#0D261C] hover:border-[#0D261C]"
                            }`}
                          >
                            {n}N
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Travelers Block */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#F7F1E5]/55 border border-[#D4C4A8]/70 p-4 flex flex-col justify-between gap-3">
                    <div>
                      <span className="block text-sm font-bold text-[#0D261C]">
                        {t("step2.adults")}
                      </span>
                      <span className="block text-xs text-[#465C50]">
                        {t("step2.adultsAge")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setAdults((a) => Math.max(1, a - 1))}
                        aria-label={t("step2.decreaseAdults")}
                        className="w-8 h-8 rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] text-sm font-bold text-[#0D261C] flex items-center justify-center cursor-pointer"
                      >
                        −
                      </button>
                      <span className="font-display text-xl font-extrabold text-[#0D261C] tabular-nums">
                        {adults}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAdults((a) => Math.min(30, a + 1))}
                        aria-label={t("step2.increaseAdults")}
                        className="w-8 h-8 rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] text-sm font-bold text-[#0D261C] flex items-center justify-center cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F7F1E5]/55 border border-[#D4C4A8]/70 p-4 flex flex-col justify-between gap-3">
                    <div>
                      <span className="block text-sm font-bold text-[#0D261C]">
                        {t("step2.children")}
                      </span>
                      <span className="block text-xs text-[#465C50]">
                        {t("step2.childrenAge")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setChildren((c) => Math.max(0, c - 1))}
                        aria-label={t("step2.decreaseChildren")}
                        className="w-8 h-8 rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] text-sm font-bold text-[#0D261C] flex items-center justify-center cursor-pointer"
                      >
                        −
                      </button>
                      <span className="font-display text-xl font-extrabold text-[#0D261C] tabular-nums">
                        {children}
                      </span>
                      <button
                        type="button"
                        onClick={() => setChildren((c) => Math.min(20, c + 1))}
                        aria-label={t("step2.increaseChildren")}
                        className="w-8 h-8 rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] text-sm font-bold text-[#0D261C] flex items-center justify-center cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {quote.dateInvalid && (
                <div className="rounded-xl border border-wf-warn-border bg-wf-warn-bg text-wf-warn-text px-4 py-2.5 text-xs font-medium">
                  {t("step2.dateWarning")}
                </div>
              )}
            </section>

            {/* STEP 3: PRIVATE VEHICLE & CHAUFFEUR */}
            <section
              id="step-vehicle"
              className="scroll-mt-24 rounded-[24px] border border-[#D4C4A8]/85 bg-[#FFFDFC] p-5 sm:p-6 shadow-[0_10px_28px_rgba(13,38,28,0.05)] flex flex-col gap-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center text-xs font-bold tabular-nums shrink-0 mt-0.5">
                    03
                  </span>
                  <div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#0D261C]">
                      {t("step3.title")}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#465C50] mt-0.5">
                      {t("step3.subtitle")}
                    </p>
                  </div>
                </div>

                <Link
                  href={`/fleet?vehicle=${selectedVehicle.fleetCategoryId}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C4A8] hover:border-[#0D261C] bg-[#F7F1E5]/65 px-3.5 py-1.5 text-xs font-semibold text-[#0D261C] transition-colors shrink-0"
                >
                  <CompassIcon className="w-3.5 h-3.5 text-[#A0762A]" />
                  <span>{t("step3.inspect3d")}</span>
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 items-stretch">
                {builderVehicles.map((v) => {
                  const active = vehicleId === v.id;
                  const isRecommended = recommendedVehicleForGroup.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVehicleId(v.id)}
                      className={`text-left rounded-2xl p-4 flex flex-col justify-between gap-4 transition-colors cursor-pointer ${
                        active
                          ? "bg-[#F7F1E5]/85 border-2 border-[#0D261C] shadow-xs"
                          : "bg-[#FFFDFC] border border-[#D4C4A8]/85 hover:border-[#0D261C]/50"
                      }`}
                    >
                      <div className="flex flex-col gap-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="w-9 h-9 rounded-xl bg-[#0D261C] text-[#E09F3E] flex items-center justify-center shrink-0">
                            <CarIcon className="w-4 h-4" />
                          </div>
                          <span
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                              active
                                ? "border-[#0D261C] bg-[#0D261C] text-[#E09F3E]"
                                : "border-[#D4C4A8]"
                            }`}
                          >
                            {active && <CheckIcon className="w-3 h-3" />}
                          </span>
                        </div>

                        <div>
                          <span className="block font-display text-base font-bold text-[#0D261C]">
                            {v.name}
                          </span>
                          <span className="block text-xs text-[#465C50] mt-0.5">
                            {v.seatsLabel} · {v.bagsLabel} · {v.paxLabel}
                          </span>
                        </div>

                        {isRecommended && (
                          <span className="inline-flex self-start rounded-full bg-[#D4A017]/20 text-[#7A4E00] px-2.5 py-0.5 text-[11px] font-semibold">
                            {t("step3.recommendedBadge")}
                          </span>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#D4C4A8]/65 flex items-baseline justify-between gap-2">
                        <span className="font-display text-base font-bold text-[#0D261C] tabular-nums">
                          {formatPrice(v.dailyRateLkr)}
                        </span>
                        <span className="text-[11px] font-medium text-[#465C50]">
                          {t("step3.perDay")}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {capacityExceeded && (
                <div className="rounded-2xl border border-wf-warn-border bg-wf-warn-bg text-wf-warn-text px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-medium">
                  <span>
                    {t("step3.capacityWarning", {
                      total: quote.totalTravelers,
                      vehicle: selectedVehicle.name,
                      max: selectedVehicle.maxPax,
                    })}
                  </span>
                  {recommendedVehicleForGroup.id !== selectedVehicle.id && (
                    <button
                      type="button"
                      onClick={() => setVehicleId(recommendedVehicleForGroup.id)}
                      className="rounded-full bg-[#0D261C] text-[#F7F1E5] px-3.5 py-1.5 text-xs font-semibold cursor-pointer shrink-0"
                    >
                      {t("step3.upgradeAction", {
                        vehicle: recommendedVehicleForGroup.name,
                      })}
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* STEP 4: ACCOMMODATION PREFERENCE (CURATED / PARTNER / BYO) */}
            <section
              id="step-stay"
              className="scroll-mt-24 rounded-[24px] border border-[#D4C4A8]/85 bg-[#FFFDFC] p-5 sm:p-6 shadow-[0_10px_28px_rgba(13,38,28,0.05)] flex flex-col gap-5"
            >
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center text-xs font-bold tabular-nums shrink-0 mt-0.5">
                  04
                </span>
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#0D261C]">
                    {t("step4.title")}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#465C50] mt-0.5">
                    {t("step4.subtitle")}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {/* Curated Stays */}
                <div
                  onClick={() => setStayMode("curated")}
                  className={`cursor-pointer rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 transition-colors ${
                    stayMode === "curated"
                      ? "bg-[#F7F1E5]/85 border-2 border-[#0D261C]"
                      : "bg-[#FFFDFC] border border-[#D4C4A8]/85 hover:border-[#0D261C]/50"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="builder-stay-mode"
                        checked={stayMode === "curated"}
                        onChange={() => setStayMode("curated")}
                        className="mt-1 accent-[#0D261C]"
                      />
                      <div>
                        <span className="block font-display text-sm sm:text-base font-bold text-[#0D261C]">
                          {t("step4.curatedTitle")}
                        </span>
                        <span className="block text-xs text-[#465C50] mt-0.5">
                          {t("step4.curatedDesc")}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#0D261C] tabular-nums">
                      {formatPrice(settings.stayTierRates[stayTier])}{" "}
                      <span className="font-normal text-[#465C50]">
                        {t("step4.perNight")}
                      </span>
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
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? "bg-[#0D261C] border-[#0D261C] text-[#F7F1E5]"
                              : "bg-[#FFFDFC] border-[#D4C4A8] text-[#0D261C] hover:border-[#0D261C]"
                          }`}
                        >
                          {t(`step4.tiers.${tierKey}`)} ·{" "}
                          <span className="tabular-nums">
                            {formatPrice(settings.stayTierRates[tierKey])}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Partner Hotel */}
                <div
                  onClick={() => setStayMode("partner")}
                  className={`cursor-pointer rounded-2xl p-4 sm:p-5 flex flex-col gap-3 transition-colors ${
                    stayMode === "partner"
                      ? "bg-[#F7F1E5]/85 border-2 border-[#0D261C]"
                      : "bg-[#FFFDFC] border border-[#D4C4A8]/85 hover:border-[#0D261C]/50"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="builder-stay-mode"
                        checked={stayMode === "partner"}
                        onChange={() => setStayMode("partner")}
                        className="mt-1 accent-[#0D261C]"
                      />
                      <div>
                        <span className="block font-display text-sm sm:text-base font-bold text-[#0D261C]">
                          {t("step4.partnerTitle")}
                        </span>
                        <span className="block text-xs text-[#465C50] mt-0.5">
                          {t("step4.partnerDesc")}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#0D261C] tabular-nums">
                      {formatPrice(selectedHotel.nightlyLkr)}{" "}
                      <span className="font-normal text-[#465C50]">
                        {t("step4.perNight")}
                      </span>
                    </span>
                  </div>

                  <div className="pl-6">
                    <label htmlFor="builder-partner-hotel" className="sr-only">
                      {t("step4.partnerTitle")}
                    </label>
                    <select
                      id="builder-partner-hotel"
                      value={partnerHotelId}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        setStayMode("partner");
                        setPartnerHotelId(e.target.value);
                      }}
                      className="w-full rounded-xl border border-[#D4C4A8] bg-[#FFFDFC] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#0D261C] focus:outline-none focus:border-[#0D261C]"
                    >
                      {partnerHotels.map((hotel) => (
                        <option key={hotel.id} value={hotel.id}>
                          {hotel.name} ({formatPrice(hotel.nightlyLkr)}
                          {t("step4.perNight")})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Bring Your Own Stay (BYO) */}
                <div
                  onClick={() => setStayMode("byo")}
                  className={`cursor-pointer rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 transition-colors ${
                    stayMode === "byo"
                      ? "bg-[#F7F1E5]/85 border-2 border-[#0D261C]"
                      : "bg-[#FFFDFC] border border-[#D4C4A8]/85 hover:border-[#0D261C]/50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="builder-stay-mode"
                      checked={stayMode === "byo"}
                      onChange={() => setStayMode("byo")}
                      className="mt-1 accent-[#0D261C]"
                    />
                    <div>
                      <span className="block font-display text-sm sm:text-base font-bold text-[#0D261C]">
                        {t("step4.byoTitle")}
                      </span>
                      <span className="block text-xs text-[#465C50] mt-0.5">
                        {t("step4.byoDesc")}
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-wf-ok-bg border border-wf-ok-border text-wf-ok-text px-3 py-1 text-xs font-bold tabular-nums shrink-0">
                    {t("step4.byoBadge", {
                      amount: formatPrice(quote.byoSavingsLkr),
                    })}
                  </span>
                </div>
              </div>
            </section>

            {/* STEP 5: EXPERIENCES & ADD-ONS */}
            <section
              id="step-addons"
              className="scroll-mt-24 rounded-[24px] border border-[#D4C4A8]/85 bg-[#FFFDFC] p-5 sm:p-6 shadow-[0_10px_28px_rgba(13,38,28,0.05)] flex flex-col gap-5"
            >
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center text-xs font-bold tabular-nums shrink-0 mt-0.5">
                  05
                </span>
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#0D261C]">
                    {t("step5.title")}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#465C50] mt-0.5">
                    {t("step5.subtitle")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {builderAddons.map((addon) => {
                  const enabled = Boolean(checkedAddons[addon.id]);
                  return (
                    <label
                      key={addon.id}
                      className={`rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        enabled
                          ? "bg-[#F7F1E5]/85 border-2 border-[#0D261C]"
                          : "bg-[#FFFDFC] border border-[#D4C4A8]/85 hover:border-[#0D261C]/50"
                      }`}
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="text-sm font-bold text-[#0D261C]">
                          {addon.label}
                        </span>
                        <span className="text-xs font-medium text-[#465C50] tabular-nums">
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
                        className="sr-only"
                      />
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold shrink-0 transition-colors ${
                          enabled
                            ? "bg-[#0D261C] text-[#E09F3E]"
                            : "bg-[#EFE6D5] text-[#0D261C]"
                        }`}
                      >
                        {enabled && <CheckIcon className="w-3 h-3" />}
                        <span>
                          {enabled ? t("step5.includedTag") : t("step5.optionalTag")}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: LUXURY STICKY LIVE QUOTE CARD */}
          <aside className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-24 rounded-[26px] bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/14 p-6 shadow-[0_24px_56px_rgba(13,38,28,0.22)] flex-col gap-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="block text-[11px] font-semibold text-[#E09F3E]">
                  {t("quote.eyebrow")}
                </span>
                <h2 className="font-display text-xl font-extrabold text-[#F7F1E5] mt-0.5">
                  {t("quote.title")}
                </h2>
              </div>
              <span className="rounded-full bg-[#15382A] border border-[#EFE6D5]/14 px-3 py-1 text-[11px] font-semibold text-[#EFE6D5] tabular-nums">
                {quote.nights}N · {quote.totalTravelers} pax
              </span>
            </div>

            {/* Live Currency Switcher */}
            <div
              role="group"
              aria-label={t("quote.currencyAria")}
              className="grid grid-cols-3 rounded-full bg-[#15382A] border border-[#EFE6D5]/14 p-1"
            >
              {CURRENCIES.map((code) => {
                const active = currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    aria-pressed={active}
                    className={`rounded-full py-1.5 text-xs font-bold tabular-nums transition-colors cursor-pointer ${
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

            {/* Mini Route & Dates Summary */}
            <div className="rounded-2xl bg-[#15382A]/85 border border-[#EFE6D5]/10 px-4 py-3 flex flex-col gap-1.5 text-xs">
              <span className="font-semibold text-[#F7F1E5] leading-snug">
                {stopNames.join(" → ") || "Sri Lanka"}
              </span>
              <span className="text-[#C8D3CD] tabular-nums">
                {startDate} → {endDate} · {selectedVehicle.name}
              </span>
            </div>

            {/* Itemized Subtotals */}
            <div className="flex flex-col gap-2.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#C8D3CD]">
                  {t("quote.routeVehicle", { nights: quote.nights })}
                </span>
                <span className="font-semibold text-[#F7F1E5] tabular-nums">
                  {formatPrice(quote.vehicleSubtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#C8D3CD]">{t("quote.accommodation")}</span>
                <span className="font-semibold text-[#F7F1E5] tabular-nums">
                  {quote.staySubtotal === 0 ? (
                    <span className="text-[#4ADE80]">{t("quote.byoDeducted")}</span>
                  ) : (
                    formatPrice(quote.staySubtotal)
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#C8D3CD]">{t("quote.addons")}</span>
                <span className="font-semibold text-[#F7F1E5] tabular-nums">
                  {formatPrice(quote.addonsSubtotal)}
                </span>
              </div>
            </div>

            {/* Total + Per-Person Split */}
            <div className="border-t border-[#EFE6D5]/14 pt-4 flex flex-col gap-2">
              <span className="text-xs font-medium text-[#C8D3CD]">
                {t("quote.estimatedTotal")}
              </span>
              <span className="font-display text-3xl font-extrabold text-[#F7F1E5] tabular-nums leading-none">
                {formatPrice(quote.totalEstimate)}
              </span>
              <span className="inline-flex self-start items-center rounded-full bg-[#15382A] border border-[#D4A017]/40 px-3 py-1 text-xs font-semibold text-[#E09F3E] tabular-nums">
                {t("quote.perPerson", {
                  price: formatPrice(quote.perPersonLkr),
                  count: quote.totalTravelers,
                })}
              </span>
            </div>

            {/* Actions: Confirm + Share with Friends + Email */}
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => openConfirmInquiry(primaryChannel)}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-full py-3 px-4 text-sm font-bold text-white shadow-md transition-opacity hover:opacity-90 cursor-pointer ${
                  isRussian ? "bg-[#229ED9]" : "bg-[#16A34A]"
                }`}
              >
                {isRussian ? (
                  <TelegramIcon className="w-4 h-4" />
                ) : (
                  <WhatsAppIcon className="w-4 h-4" />
                )}
                <span>
                  {isRussian ? t("quote.confirmTelegram") : t("quote.confirmWhatsApp")}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShareModalOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] py-3 px-4 text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                <ShareIcon className="w-4 h-4" />
                <span>
                  {isModifiedFromShared
                    ? t("quote.shareUpdated")
                    : t("quote.shareWithFriends")}
                </span>
              </button>

              <button
                type="button"
                onClick={() => openConfirmInquiry("email")}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#EFE6D5]/20 hover:border-[#E09F3E] bg-[#15382A]/70 text-[#EFE6D5] py-2.5 px-4 text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>{t("quote.requestEmail")}</span>
                <ArrowRightIcon className="w-3.5 h-3.5 text-[#E09F3E]" />
              </button>
            </div>

            <p className="text-[11px] text-[#C8D3CD]/85 leading-relaxed">
              {t("quote.disclaimer")}
            </p>
          </aside>
        </div>
      </section>

      {/* MOBILE STICKY BOTTOM PRICE + SHARE BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0D261C] text-[#F7F1E5] border-t border-[#EFE6D5]/15 shadow-[0_-14px_34px_rgba(13,38,28,0.35)]">
        {mobileBreakdownOpen && (
          <div className="border-b border-[#EFE6D5]/12 bg-[#15382A] px-4 py-3.5 flex flex-col gap-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#C8D3CD]">{t("quote.currencyAria")}</span>
              <div className="inline-flex rounded-full bg-[#0D261C] p-0.5">
                {CURRENCIES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums cursor-pointer ${
                      currency === code
                        ? "bg-[#D4A017] text-[#0D261C]"
                        : "text-[#C8D3CD]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#C8D3CD]">
                {t("quote.routeVehicle", { nights: quote.nights })}
              </span>
              <span className="font-semibold tabular-nums">
                {formatPrice(quote.vehicleSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#C8D3CD]">{t("quote.accommodation")}</span>
              <span className="font-semibold tabular-nums">
                {quote.staySubtotal === 0
                  ? t("quote.byoDeducted")
                  : formatPrice(quote.staySubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#C8D3CD]">{t("quote.addons")}</span>
              <span className="font-semibold tabular-nums">
                {formatPrice(quote.addonsSubtotal)}
              </span>
            </div>
            <div className="pt-2 border-t border-[#EFE6D5]/12 text-[#E09F3E] font-semibold tabular-nums">
              {t("quote.perPerson", {
                price: formatPrice(quote.perPersonLkr),
                count: quote.totalTravelers,
              })}
            </div>
          </div>
        )}

        <div className="px-4 py-3 flex items-center justify-between gap-2.5">
          <div className="flex flex-col min-w-0">
            <span className="font-display text-lg font-extrabold text-[#F7F1E5] tabular-nums leading-tight truncate">
              {formatPrice(quote.totalEstimate)}
            </span>
            <button
              type="button"
              onClick={() => setMobileBreakdownOpen((prev) => !prev)}
              className="self-start text-[11px] font-semibold text-[#E09F3E] underline underline-offset-4 cursor-pointer"
            >
              {mobileBreakdownOpen ? t("quote.hideBreakdown") : t("quote.viewBreakdown")}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] px-3.5 py-2.5 text-xs font-bold cursor-pointer"
            >
              <ShareIcon className="w-3.5 h-3.5" />
              <span>{t("quote.shareShort")}</span>
            </button>

            <button
              type="button"
              onClick={() => openConfirmInquiry(primaryChannel)}
              className={`inline-flex items-center gap-1.5 rounded-full text-white px-4 py-2.5 text-xs font-bold cursor-pointer ${
                isRussian ? "bg-[#229ED9]" : "bg-[#16A34A]"
              }`}
            >
              {isRussian ? (
                <TelegramIcon className="w-4 h-4" />
              ) : (
                <WhatsAppIcon className="w-4 h-4" />
              )}
              <span>{t("quote.confirmShort")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* SHARE CUSTOM TRIP MODAL */}
      <ShareTripModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        baseConfig={currentShareConfig}
        nights={quote.nights}
        totalTravelers={quote.totalTravelers}
        vehicleName={selectedVehicle.name}
        staySummary={staySummaryText}
        totalFormatted={formatPrice(quote.totalEstimate)}
        perPersonFormatted={formatPrice(quote.perPersonLkr)}
        initialTripName={defaultShareTripName}
        initialSenderName={initialSharedTrip?.by ?? ""}
        initialNote={initialSharedTrip?.nt ?? ""}
      />
    </main>
  );
}
