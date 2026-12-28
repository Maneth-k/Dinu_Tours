import {
  calculateRouteDistanceKm,
  DESTINATIONS,
  formatMoney,
  ROUTE_PRESETS,
  type BuilderVehicleId,
  type CurrencyCode,
  type LanguageCode,
} from "@/data/destinations";
import { BUILDER_ADDONS, BUILDER_VEHICLES, PARTNER_HOTELS } from "@/data/fleet";

export type StayMode = "curated" | "partner" | "byo";
export type StayTier = "budget" | "mid" | "luxury";
export type RouteMode = "fixed" | "custom";

export const TIER_NIGHTLY_LKR: Record<StayTier, { label: string; rate: number }> = {
  budget: { label: "Budget", rate: 12000 },
  mid: { label: "Mid-Range", rate: 18000 },
  luxury: { label: "Luxury", rate: 35000 },
};

export interface SharedTripConfig {
  v: 1;
  rm: RouteMode;
  pr?: string;
  st: string[];
  sd: string;
  ed: string;
  ad: number;
  ch: number;
  vh: BuilderVehicleId;
  sm: StayMode;
  tr: StayTier;
  ht?: string;
  ao: string[];
  cu: CurrencyCode;
  tn?: string;
  by?: string;
  nt?: string;
}

export interface TripQuoteBreakdown {
  nights: number;
  dateInvalid: boolean;
  totalTravelers: number;
  distanceKm: number;
  vehicleSubtotal: number;
  staySubtotal: number;
  byoSavingsLkr: number;
  addonsSubtotal: number;
  totalEstimate: number;
  perPersonLkr: number;
}

const VALID_CURRENCIES: CurrencyCode[] = ["LKR", "USD", "EUR"];
const VALID_VEHICLES: BuilderVehicleId[] = ["sedan", "kdh", "rosa"];
const VALID_STAY_MODES: StayMode[] = ["curated", "partner", "byo"];
const VALID_STAY_TIERS: StayTier[] = ["budget", "mid", "luxury"];
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function bytesToBase64Url(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const base64 = padded + "=".repeat(padLen);

  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(base64, "base64"));
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function sanitizeText(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : undefined;
}

export function encodeSharedTrip(config: SharedTripConfig): string {
  const compact: SharedTripConfig = {
    v: 1,
    rm: config.rm,
    ...(config.rm === "fixed" && config.pr ? { pr: config.pr } : {}),
    st: config.st.slice(0, 12),
    sd: config.sd,
    ed: config.ed,
    ad: Math.min(30, Math.max(1, Math.round(config.ad))),
    ch: Math.min(20, Math.max(0, Math.round(config.ch))),
    vh: config.vh,
    sm: config.sm,
    tr: config.tr,
    ...(config.sm === "partner" && config.ht ? { ht: config.ht } : {}),
    ao: config.ao,
    cu: config.cu,
    ...(sanitizeText(config.tn, 60) ? { tn: sanitizeText(config.tn, 60) } : {}),
    ...(sanitizeText(config.by, 40) ? { by: sanitizeText(config.by, 40) } : {}),
    ...(sanitizeText(config.nt, 140) ? { nt: sanitizeText(config.nt, 140) } : {}),
  };

  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeSharedTrip(token: string | null | undefined): SharedTripConfig | null {
  if (!token || typeof token !== "string" || token.length > 2000) return null;

  try {
    const bytes = base64UrlToBytes(token.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== "object") return null;

    const raw = parsed as Record<string, unknown>;
    if (raw.v !== 1) return null;

    const rm: RouteMode = raw.rm === "fixed" ? "fixed" : "custom";
    const pr =
      typeof raw.pr === "string" && ROUTE_PRESETS.some((r) => r.id === raw.pr)
        ? raw.pr
        : undefined;

    const rawStops = Array.isArray(raw.st) ? raw.st : [];
    const st = rawStops.filter(
      (id): id is string =>
        typeof id === "string" && DESTINATIONS.some((d) => d.id === id),
    );
    const stops = st.length > 0 ? st.slice(0, 12) : ["colombo", "kandy", "ella"];

    const sd =
      typeof raw.sd === "string" && ISO_DATE_RE.test(raw.sd) ? raw.sd : "2026-12-15";
    const ed =
      typeof raw.ed === "string" && ISO_DATE_RE.test(raw.ed) ? raw.ed : "2026-12-18";

    const adNum = typeof raw.ad === "number" && Number.isFinite(raw.ad) ? Math.round(raw.ad) : 2;
    const chNum = typeof raw.ch === "number" && Number.isFinite(raw.ch) ? Math.round(raw.ch) : 0;

    const vh: BuilderVehicleId = VALID_VEHICLES.includes(raw.vh as BuilderVehicleId)
      ? (raw.vh as BuilderVehicleId)
      : "kdh";

    const sm: StayMode = VALID_STAY_MODES.includes(raw.sm as StayMode)
      ? (raw.sm as StayMode)
      : "curated";

    const tr: StayTier = VALID_STAY_TIERS.includes(raw.tr as StayTier)
      ? (raw.tr as StayTier)
      : "mid";

    const ht =
      typeof raw.ht === "string" && PARTNER_HOTELS.some((h) => h.id === raw.ht)
        ? raw.ht
        : PARTNER_HOTELS[0].id;

    const rawAddons = Array.isArray(raw.ao) ? raw.ao : [];
    const ao = rawAddons.filter(
      (id): id is string =>
        typeof id === "string" && BUILDER_ADDONS.some((a) => a.id === id),
    );

    const cu: CurrencyCode = VALID_CURRENCIES.includes(raw.cu as CurrencyCode)
      ? (raw.cu as CurrencyCode)
      : "USD";

    return {
      v: 1,
      rm,
      pr,
      st: stops,
      sd,
      ed,
      ad: Math.min(30, Math.max(1, adNum)),
      ch: Math.min(20, Math.max(0, chNum)),
      vh,
      sm,
      tr,
      ht,
      ao,
      cu,
      tn: sanitizeText(raw.tn, 60),
      by: sanitizeText(raw.by, 40),
      nt: sanitizeText(raw.nt, 140),
    };
  } catch {
    return null;
  }
}

export function calculateTripQuote(input: {
  routeMode: RouteMode;
  selectedPresetId?: string;
  stops: string[];
  startDate: string;
  endDate: string;
  adults: number;
  children: number;
  vehicleId: BuilderVehicleId;
  stayMode: StayMode;
  stayTier: StayTier;
  partnerHotelId?: string;
  enabledAddonIds: string[];
  overrides?: {
    presets?: typeof ROUTE_PRESETS;
    vehicles?: typeof BUILDER_VEHICLES;
    hotels?: typeof PARTNER_HOTELS;
    addons?: typeof BUILDER_ADDONS;
    stayTierRates?: Record<StayTier, number>;
  };
}): TripQuoteBreakdown {
  const s = new Date(input.startDate);
  const e = new Date(input.endDate);
  const diffDays = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  const dateInvalid = Number.isNaN(diffDays) || diffDays <= 0;
  const nights = dateInvalid ? 1 : diffDays;

  const totalTravelers = Math.max(1, input.adults + input.children);

  const presetsList = input.overrides?.presets ?? ROUTE_PRESETS;
  const vehiclesList = input.overrides?.vehicles ?? BUILDER_VEHICLES;
  const hotelsList = input.overrides?.hotels ?? PARTNER_HOTELS;
  const addonsList = input.overrides?.addons ?? BUILDER_ADDONS;
  const tierRates = input.overrides?.stayTierRates;

  let distanceKm = calculateRouteDistanceKm(input.stops);
  if (input.routeMode === "fixed" && input.selectedPresetId) {
    const preset = presetsList.find((r) => r.id === input.selectedPresetId);
    if (preset) distanceKm = preset.distanceKm;
  }

  const selectedVehicle =
    vehiclesList.find((v) => v.id === input.vehicleId) ?? vehiclesList[1] ?? BUILDER_VEHICLES[1];
  const selectedHotel =
    hotelsList.find((h) => h.id === input.partnerHotelId) ?? hotelsList[0] ?? PARTNER_HOTELS[0];

  const vehicleSubtotal = selectedVehicle.dailyRateLkr * nights;

  const curatedNightly = tierRates
    ? tierRates[input.stayTier]
    : TIER_NIGHTLY_LKR[input.stayTier].rate;

  const stayNightly =
    input.stayMode === "byo"
      ? 0
      : input.stayMode === "partner"
        ? selectedHotel.nightlyLkr
        : curatedNightly;

  const staySubtotal = stayNightly * nights;
  const byoSavingsLkr = curatedNightly * nights;

  const addonsSubtotal = addonsList.reduce(
    (sum, addon) => (input.enabledAddonIds.includes(addon.id) ? sum + addon.priceLkr : sum),
    0,
  );

  const totalEstimate = vehicleSubtotal + staySubtotal + addonsSubtotal;
  const perPersonLkr = Math.round(totalEstimate / totalTravelers);

  return {
    nights,
    dateInvalid,
    totalTravelers,
    distanceKm,
    vehicleSubtotal,
    staySubtotal,
    byoSavingsLkr,
    addonsSubtotal,
    totalEstimate,
    perPersonLkr,
  };
}

export function formatSharedTripSummaryLine(
  config: SharedTripConfig,
  locale: LanguageCode = "en",
): {
  routeText: string;
  totalFormatted: string;
  perPersonFormatted: string;
  nights: number;
  vehicleName: string;
  totalTravelers: number;
} {
  const quote = calculateTripQuote({
    routeMode: config.rm,
    selectedPresetId: config.pr,
    stops: config.st,
    startDate: config.sd,
    endDate: config.ed,
    adults: config.ad,
    children: config.ch,
    vehicleId: config.vh,
    stayMode: config.sm,
    stayTier: config.tr,
    partnerHotelId: config.ht,
    enabledAddonIds: config.ao,
  });

  const routeText = config.st
    .map((id) => DESTINATIONS.find((d) => d.id === id)?.name ?? id)
    .join(" → ");

  const vehicleName =
    BUILDER_VEHICLES.find((v) => v.id === config.vh)?.name ?? "KDH Van";

  return {
    routeText,
    totalFormatted: formatMoney(quote.totalEstimate, config.cu, locale),
    perPersonFormatted: formatMoney(quote.perPersonLkr, config.cu, locale),
    nights: quote.nights,
    vehicleName,
    totalTravelers: quote.totalTravelers,
  };
}
