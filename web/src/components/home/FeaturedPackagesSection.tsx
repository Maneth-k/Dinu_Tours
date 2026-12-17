"use client";

import React from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useAppState } from "@/context/AppStateContext";
import { PACKAGES } from "@/data/packages";
import { ArrowRightIcon } from "@/components/ui/Icons";

type BentoSlotKey = "hero" | "wide" | "hill" | "wildlife";

interface BentoCardConfig {
  key: BentoSlotKey;
  packageId: string;
  hasHighlights?: boolean;
  img: string;
  alt: string;
}

const HERO_CARD: BentoCardConfig = {
  key: "hero",
  packageId: "grand-family-rosa",
  hasHighlights: true,
  img: "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg",
  alt: "Panoramic golden-hour aerial view of Sri Lanka's palm-lined southern coastline",
};

const WIDE_CARD: BentoCardConfig = {
  key: "wide",
  packageId: "sigiriya-cultural",
  img: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
  alt: "Whitewashed ancient stupa rising above palms in warm twilight in Anuradhapura",
};

const COMPACT_CARDS: BentoCardConfig[] = [
  {
    key: "hill",
    packageId: "misty-ella-highlands",
    img: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
    alt: "Blue highland train crossing the Nine Arch Bridge in misty Ella hills",
  },
  {
    key: "wildlife",
    packageId: "south-coast-yala",
    img: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
    alt: "Wild Asian elephants wading through a sunlit river in Sri Lanka",
  },
];

function ClockIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </svg>
  );
}

function PinIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function ArrowUpRightIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="8 7 17 7 17 16" />
    </svg>
  );
}

function CheckCircleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <polyline points="8.5 12.2 11 14.7 15.8 9.8" />
    </svg>
  );
}

interface TileProps {
  config: BentoCardConfig;
  variant: "hero" | "wide" | "compact";
  ribbon: string;
  category: string;
  title: string;
  duration: string;
  route: string;
  highlights?: string[];
  formattedPrice: string;
  sampleEstimateLabel: string;
  fromLabel: string;
  perTripLabel: string;
  enquireLabel: string;
  onEnquire: () => void;
}

function PackageBentoTile({
  config,
  variant,
  ribbon,
  category,
  title,
  duration,
  route,
  highlights,
  formattedPrice,
  sampleEstimateLabel,
  fromLabel,
  perTripLabel,
  enquireLabel,
  onEnquire,
}: TileProps) {
  const isHero = variant === "hero";
  const isCompact = variant === "compact";

  return (
    <article
      className={`group relative overflow-hidden rounded-[26px] bg-[#0D261C] text-[#F7F1E5] border border-[#0D261C]/15 shadow-[0_18px_46px_rgba(13,38,28,0.16)] flex flex-col justify-between ${
        isHero
          ? "min-h-[540px] lg:min-h-[650px] h-full"
          : isCompact
            ? "min-h-[305px] lg:min-h-[315px]"
            : "min-h-[300px] lg:min-h-[315px]"
      }`}
    >
      <div className="absolute inset-0 z-0">
        <Image
          src={config.img}
          alt={config.alt}
          fill
          sizes={
            isHero
              ? "(max-width: 1024px) 100vw, 50vw"
              : isCompact
                ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                : "(max-width: 1024px) 100vw, 50vw"
          }
          className="object-cover object-center transition-transform duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: isHero
              ? "linear-gradient(180deg, rgba(13, 38, 28, 0.24) 0%, rgba(13, 38, 28, 0.14) 36%, rgba(13, 38, 28, 0.80) 68%, rgba(13, 38, 28, 0.97) 100%)"
              : "linear-gradient(180deg, rgba(13, 38, 28, 0.28) 0%, rgba(13, 38, 28, 0.22) 32%, rgba(13, 38, 28, 0.84) 68%, rgba(13, 38, 28, 0.97) 100%)",
          }}
        />
      </div>

      {/* Top-Right Diagonal Corner Ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 z-20 w-36 h-36 overflow-hidden"
      >
        <span className="absolute top-[26px] -right-[42px] w-[176px] rotate-45 bg-[#E09F3E] text-[#0D261C] text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-center py-1.5 shadow-md">
          {ribbon}
        </span>
      </div>

      {/* Top Row: Duration Pill */}
      <div className={`relative z-10 ${isHero ? "p-6" : "p-5"}`}>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFFDFC]/95 text-[#0D261C] text-xs font-semibold shadow-sm backdrop-blur-sm">
          <ClockIcon className="w-3.5 h-3.5 text-[#A0762A]" />
          <span>{duration}</span>
        </span>
      </div>

      {/* Bottom Content Stack */}
      <div className={`relative z-10 flex flex-col ${isHero ? "p-6 sm:p-7 gap-4" : "p-5 gap-3"}`}>
        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E09F3E]">
            {category}
          </span>

          <Link
            href={`/build-your-trip?package=${config.packageId}`}
            className="hover:text-[#E09F3E] transition-colors"
          >
            <h3
              className={`font-display font-extrabold tracking-tight text-[#F7F1E5] leading-[1.08] text-balance ${
                isHero
                  ? "text-3xl sm:text-4xl xl:text-[40px]"
                  : isCompact
                    ? "text-xl xl:text-[22px]"
                    : "text-2xl sm:text-[26px]"
              }`}
            >
              {title}
            </h3>
          </Link>

          <p className="inline-flex items-start gap-1.5 text-xs text-[#C8D3CD] leading-snug">
            <PinIcon className="w-3.5 h-3.5 text-[#E09F3E] shrink-0 mt-0.5" />
            <span>{route}</span>
          </p>

          {highlights && highlights.length > 0 && (
            <ul className="mt-2 flex flex-col gap-2">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs sm:text-[13px] text-[#EFE6D5]/92 leading-snug"
                >
                  <CheckCircleIcon className="w-4 h-4 text-[#E09F3E] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div
          className={`border-t border-[#EFE6D5]/15 flex flex-wrap items-end justify-between gap-3 ${
            isHero ? "pt-4 mt-1" : "pt-3.5 mt-0.5"
          }`}
        >
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8D3CD]">
              {sampleEstimateLabel}
            </span>
            <div className="flex items-baseline gap-1 flex-wrap mt-0.5">
              <span
                className={`font-display font-extrabold text-[#F7F1E5] tabular-nums whitespace-nowrap ${
                  isHero
                    ? "text-xl sm:text-2xl"
                    : isCompact
                      ? "text-base xl:text-lg"
                      : "text-lg sm:text-xl"
                }`}
              >
                {fromLabel} {formattedPrice}
              </span>
              <span className="text-[11px] font-medium text-[#C8D3CD] whitespace-nowrap">
                {perTripLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEnquire}
              className={`rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap ${
                isCompact ? "px-3.5 py-2 text-xs" : "px-5 py-2.5 text-xs sm:text-sm"
              }`}
            >
              {enquireLabel}
            </button>
            <Link
              href={`/build-your-trip?package=${config.packageId}`}
              aria-label={title}
              className={`rounded-full bg-[#15382A]/90 hover:bg-[#F7F1E5] text-[#F7F1E5] hover:text-[#0D261C] border border-[#EFE6D5]/20 flex items-center justify-center transition-colors shrink-0 ${
                isCompact ? "w-8 h-8" : "w-10 h-10"
              }`}
            >
              <ArrowUpRightIcon className={isCompact ? "w-3.5 h-3.5" : "w-4 h-4"} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function FeaturedPackagesSection() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("featuredPackages");
  const { formatPrice, openConversionModal, currency } = useAppState();

  const resolvePackage = (id: string) =>
    PACKAGES.find((pkg) => pkg.id === id) ?? PACKAGES[0];

  const handleEnquire = (config: BentoCardConfig) => {
    const pkg = resolvePackage(config.packageId);
    const title = t(`cards.${config.key}.title`);
    const duration = t(`cards.${config.key}.duration`);
    const route = t(`cards.${config.key}.route`);
    const priceLabel = formatPrice(pkg.startingLkr);

    openConversionModal({
      channel: locale === "ru" ? "telegram" : "whatsapp",
      title: t("modalTitle", { title }),
      lines: [
        { label: t("modalPackage"), value: title },
        { label: t("modalDuration"), value: duration },
        { label: t("modalRoute"), value: route },
        { label: t("modalEstimate"), value: `${t("from")} ${priceLabel} (${currency})` },
      ],
      messagePreview: t("modalMessage", { title, duration, price: priceLabel }),
    });
  };

  const heroPkg = resolvePackage(HERO_CARD.packageId);
  const widePkg = resolvePackage(WIDE_CARD.packageId);

  return (
    <section
      aria-labelledby="featured-packages-heading"
      className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-6 pb-14 md:pt-8 md:pb-20"
    >
      {/* Editorial Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 md:mb-10">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#D4A017] text-[#0D261C] text-[11px] font-bold uppercase tracking-[0.16em] shadow-xs mb-3.5">
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" />
            </svg>
            <span>{t("badge")}</span>
          </span>

          <h2
            id="featured-packages-heading"
            className="font-display text-3xl sm:text-4xl md:text-[46px] font-extrabold tracking-tight leading-[1.08] text-[#0D261C]"
          >
            {t("headingLead")} <span className="text-[#C79940]">{t("headingAccent")}</span>
          </h2>

          <p className="text-sm sm:text-base text-[#465C50] mt-3 leading-relaxed text-pretty">
            {t("subtitle")}
          </p>
        </div>

        <Link
          href="/packages"
          className="group self-start md:self-end inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5] text-xs sm:text-sm font-semibold shadow-md transition-colors whitespace-nowrap shrink-0"
        >
          <span>{t("viewAll")}</span>
          <span className="w-8 h-8 rounded-full bg-[#D4A017] group-hover:bg-[#E09F3E] text-[#0D261C] flex items-center justify-center transition-colors">
            <ArrowRightIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>

      {/* Asymmetric 4-Card Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6">
          <PackageBentoTile
            config={HERO_CARD}
            variant="hero"
            ribbon={t("cards.hero.ribbon")}
            category={t("cards.hero.category")}
            title={t("cards.hero.title")}
            duration={t("cards.hero.duration")}
            route={t("cards.hero.route")}
            highlights={[t("cards.hero.h1"), t("cards.hero.h2"), t("cards.hero.h3")]}
            formattedPrice={formatPrice(heroPkg.startingLkr)}
            sampleEstimateLabel={t("sampleEstimate")}
            fromLabel={t("from")}
            perTripLabel={t("perTrip")}
            enquireLabel={t("enquire")}
            onEnquire={() => handleEnquire(HERO_CARD)}
          />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-5">
          <PackageBentoTile
            config={WIDE_CARD}
            variant="wide"
            ribbon={t("cards.wide.ribbon")}
            category={t("cards.wide.category")}
            title={t("cards.wide.title")}
            duration={t("cards.wide.duration")}
            route={t("cards.wide.route")}
            formattedPrice={formatPrice(widePkg.startingLkr)}
            sampleEstimateLabel={t("sampleEstimate")}
            fromLabel={t("from")}
            perTripLabel={t("perTrip")}
            enquireLabel={t("enquire")}
            onEnquire={() => handleEnquire(WIDE_CARD)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 flex-1">
            {COMPACT_CARDS.map((compactCard) => {
              const compactPkg = resolvePackage(compactCard.packageId);
              return (
                <PackageBentoTile
                  key={compactCard.packageId}
                  config={compactCard}
                  variant="compact"
                  ribbon={t(`cards.${compactCard.key}.ribbon`)}
                  category={t(`cards.${compactCard.key}.category`)}
                  title={t(`cards.${compactCard.key}.title`)}
                  duration={t(`cards.${compactCard.key}.duration`)}
                  route={t(`cards.${compactCard.key}.route`)}
                  formattedPrice={formatPrice(compactPkg.startingLkr)}
                  sampleEstimateLabel={t("sampleEstimate")}
                  fromLabel={t("from")}
                  perTripLabel={t("perTrip")}
                  enquireLabel={t("enquire")}
                  onEnquire={() => handleEnquire(compactCard)}
                />
              );
            })}
          </div>
        </div>
      </div>

      <p className="mt-4 text-[11px] text-[#465C50]/85">{t("footnote")}</p>
    </section>
  );
}
