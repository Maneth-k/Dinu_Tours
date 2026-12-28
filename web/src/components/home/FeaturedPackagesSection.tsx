"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useAppState } from "@/context/AppStateContext";
import { useCatalog } from "@/context/CatalogContext";
import { ArrowRightIcon } from "@/components/ui/Icons";

type PackageSlotKey = "hero" | "wide" | "hill" | "wildlife";

interface PackageCardConfig {
  key: PackageSlotKey;
  packageId: string;
  img: string;
  alt: string;
}

const FEATURED_CARDS: PackageCardConfig[] = [
  {
    key: "hero",
    packageId: "grand-family-rosa",
    img: "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg",
    alt: "Panoramic golden-hour aerial view of Sri Lanka's palm-lined southern coastline",
  },
  {
    key: "wide",
    packageId: "sigiriya-cultural",
    img: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
    alt: "Whitewashed ancient stupa rising above palms in warm twilight in Anuradhapura",
  },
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

const TOTAL_CARDS = FEATURED_CARDS.length;
const LOOP_COPIES = [0, 1, 2] as const;
const MIDDLE_COPY_START = TOTAL_CARDS;

function ChevronLeftIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function ChevronRightIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

export function FeaturedPackagesSection() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("featuredPackages");
  const { formatPrice, openConversionModal, currency } = useAppState();
  const { packages } = useCatalog();

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const activeFlatRef = useRef(MIDDLE_COPY_START);
  const isJumpingRef = useRef(false);
  const hasCenteredRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const resolvePackage = (id: string) =>
    packages.find((pkg) => pkg.id === id) ?? packages[0];

  const handleEnquire = (config: PackageCardConfig) => {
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

  const getSetWidth = useCallback(() => {
    const first = cardRefs.current[0];
    const secondSetFirst = cardRefs.current[TOTAL_CARDS];
    if (!first || !secondSetFirst) return 0;
    return secondSetFirst.offsetLeft - first.offsetLeft;
  }, []);

  const jumpScrollLeft = useCallback((left: number) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    isJumpingRef.current = true;
    const prevBehavior = scroller.style.scrollBehavior;
    const prevSnap = scroller.style.scrollSnapType;
    scroller.style.scrollBehavior = "auto";
    scroller.style.scrollSnapType = "none";
    scroller.scrollLeft = left;
    // Force reflow so the jump commits cleanly before re-enabling snap/smooth scroll
    void scroller.offsetWidth;
    scroller.style.scrollSnapType = prevSnap;
    scroller.style.scrollBehavior = prevBehavior;
    window.requestAnimationFrame(() => {
      isJumpingRef.current = false;
    });
  }, []);

  // Position cleanly at the first card of the middle copy on mount / resize
  useEffect(() => {
    const scroller = scrollerRef.current;
    const startCard = cardRefs.current[MIDDLE_COPY_START];
    if (!scroller || !startCard) return;

    const placeAtStart = () => {
      if (hasCenteredRef.current) return;
      hasCenteredRef.current = true;
      jumpScrollLeft(startCard.offsetLeft - scroller.offsetLeft);
      activeFlatRef.current = MIDDLE_COPY_START;
      setActiveIndex(0);
    };

    placeAtStart();
    const ro = new ResizeObserver(() => {
      const target = cardRefs.current[activeFlatRef.current];
      if (!target || !scroller || isJumpingRef.current) return;
      jumpScrollLeft(target.offsetLeft - scroller.offsetLeft);
    });
    ro.observe(scroller);
    return () => ro.disconnect();
  }, [jumpScrollLeft]);

  const syncActiveAndLoop = useCallback(
    (allowRebase: boolean) => {
      const scroller = scrollerRef.current;
      if (!scroller || isJumpingRef.current) return;

      const containerLeft = scroller.scrollLeft;
      let closestFlat = activeFlatRef.current;
      let closestDist = Number.POSITIVE_INFINITY;

      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const dist = Math.abs(el.offsetLeft - scroller.offsetLeft - containerLeft);
        if (dist < closestDist) {
          closestDist = dist;
          closestFlat = idx;
        }
      });

      activeFlatRef.current = closestFlat;
      setActiveIndex(closestFlat % TOTAL_CARDS);

      if (allowRebase) {
        const setWidth = getSetWidth();
        if (setWidth <= 0) return;
        if (closestFlat < TOTAL_CARDS) {
          activeFlatRef.current = closestFlat + TOTAL_CARDS;
          jumpScrollLeft(scroller.scrollLeft + setWidth);
        } else if (closestFlat >= TOTAL_CARDS * 2) {
          activeFlatRef.current = closestFlat - TOTAL_CARDS;
          jumpScrollLeft(scroller.scrollLeft - setWidth);
        }
      }
    },
    [getSetWidth, jumpScrollLeft],
  );

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    let rafId: number | null = null;
    let settleTimer: number | null = null;

    const onScroll = () => {
      if (isJumpingRef.current) return;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          syncActiveAndLoop(false);
        });
      }
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        syncActiveAndLoop(true);
      }, 140);
    };

    const onScrollEnd = () => {
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      syncActiveAndLoop(true);
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("scrollend", onScrollEnd);
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("scrollend", onScrollEnd);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
    };
  }, [syncActiveAndLoop]);

  const stepBy = useCallback(
    (direction: -1 | 1) => {
      const scroller = scrollerRef.current;
      if (!scroller) return;

      let targetFlat = activeFlatRef.current + direction;
      const setWidth = getSetWidth();

      // Pre-rebase silently if stepping off either outer copy so animation never hits a hard stop
      if (setWidth > 0 && targetFlat < 0) {
        activeFlatRef.current += TOTAL_CARDS;
        targetFlat = activeFlatRef.current + direction;
        jumpScrollLeft(scroller.scrollLeft + setWidth);
      } else if (setWidth > 0 && targetFlat >= TOTAL_CARDS * LOOP_COPIES.length) {
        activeFlatRef.current -= TOTAL_CARDS;
        targetFlat = activeFlatRef.current + direction;
        jumpScrollLeft(scroller.scrollLeft - setWidth);
      }

      const targetEl = cardRefs.current[targetFlat];
      if (!targetEl) return;
      activeFlatRef.current = targetFlat;
      setActiveIndex(targetFlat % TOTAL_CARDS);
      scroller.scrollTo({
        left: targetEl.offsetLeft - scroller.offsetLeft,
        behavior: "smooth",
      });
    },
    [getSetWidth, jumpScrollLeft],
  );

  const scrollToLogical = useCallback((logicalIdx: number) => {
    const scroller = scrollerRef.current;
    const normalized = ((logicalIdx % TOTAL_CARDS) + TOTAL_CARDS) % TOTAL_CARDS;
    const targetFlat = MIDDLE_COPY_START + normalized;
    const targetEl = cardRefs.current[targetFlat];
    if (!scroller || !targetEl) return;
    activeFlatRef.current = targetFlat;
    setActiveIndex(normalized);
    scroller.scrollTo({
      left: targetEl.offsetLeft - scroller.offsetLeft,
      behavior: "smooth",
    });
  }, []);

  return (
    <section
      aria-labelledby="featured-packages-heading"
      className="w-full pt-10 pb-16 md:pt-14 md:pb-24 overflow-x-clip"
    >
      {/* Editorial Header Row (aligned to page container) */}
      <div className="w-full max-w-[1280px] mx-auto px-4 md:px-6 mb-8 md:mb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="max-w-xl">
            <h2
              id="featured-packages-heading"
              className="font-display text-3xl sm:text-4xl md:text-[40px] font-bold tracking-tight leading-[1.1] text-[#093C2F]"
            >
              {t("headingLead")} {t("headingAccent")}
            </h2>
            <p className="text-sm sm:text-base text-[#093C2F]/70 mt-2 leading-relaxed text-pretty">
              {t("subtitle")}
            </p>
          </div>

          <Link
            href="/packages"
            className="group self-start sm:self-end inline-flex items-center gap-4 pl-6 pr-1.5 py-1.5 rounded-full border border-[#093C2F]/18 bg-[#FDFEFD] hover:border-[#A0762A] text-[11px] font-bold uppercase tracking-[0.14em] text-[#093C2F] transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t("viewAll")}</span>
            <span className="w-9 h-9 rounded-full bg-[#A0762A] group-hover:bg-[#C79940] text-[#FDFEFD] flex items-center justify-center transition-colors">
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </div>

      {/* Endless Horizontal Scroll-Snap Strip with Bigger Left Chevron Rail */}
      <div className="relative w-full">
        <div className="flex items-center">
          {/* Desktop Left Rail Chevrons */}
          <div className="hidden lg:flex items-center justify-center gap-1 shrink-0 w-[max(112px,calc((100vw-1280px)/2+48px))] pl-4 pr-4">
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Previous package"
              className="w-12 h-12 rounded-full flex items-center justify-center text-[#093C2F] hover:bg-[#093C2F]/6 active:scale-95 transition-all cursor-pointer"
            >
              <ChevronLeftIcon className="w-9 h-9" />
            </button>
            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label="Next package"
              className="w-12 h-12 rounded-full flex items-center justify-center text-[#093C2F] hover:bg-[#093C2F]/6 active:scale-95 transition-all cursor-pointer"
            >
              <ChevronRightIcon className="w-9 h-9" />
            </button>
          </div>

          {/* 1-Card Endless Horizontal Scroll-Snap Track */}
          <div
            ref={scrollerRef}
            className="flex-1 min-w-0 flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar px-4 md:px-6 lg:pl-0 lg:pr-12 scroll-px-4 md:scroll-px-6 lg:scroll-px-0"
          >
            {LOOP_COPIES.map((copyIdx) =>
              FEATURED_CARDS.map((card, idx) => {
                const flatIdx = copyIdx * TOTAL_CARDS + idx;
                const pkg = resolvePackage(card.packageId);
                const title = t(`cards.${card.key}.title`);
                const duration = t(`cards.${card.key}.duration`);
                const route = t(`cards.${card.key}.route`);
                const priceLabel = formatPrice(pkg.startingLkr);

                return (
                  <article
                    key={`${copyIdx}-${card.packageId}`}
                    ref={(el) => {
                      cardRefs.current[flatIdx] = el;
                    }}
                    aria-hidden={copyIdx !== 1 ? true : undefined}
                    className="group snap-start shrink-0 w-[90vw] sm:w-[82vw] md:w-[740px] lg:w-[min(74vw,940px)] grid grid-cols-1 md:grid-cols-[44%_56%] rounded-none bg-[#FDFEFD] border border-[#093C2F]/12 overflow-hidden"
                  >
                    {/* Left: Crisp Full-Bleed Photo */}
                    <Link
                      href={`/build-your-trip?package=${card.packageId}`}
                      tabIndex={copyIdx !== 1 ? -1 : undefined}
                      className="relative block aspect-[4/3] md:aspect-auto md:min-h-[420px] lg:min-h-[470px] overflow-hidden bg-[#093C2F]"
                    >
                      <Image
                        src={card.img}
                        alt={copyIdx === 1 ? card.alt : ""}
                        fill
                        sizes="(max-width: 767px) 90vw, (max-width: 1023px) 360px, 420px"
                        className="object-cover object-center transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      />
                    </Link>

                    {/* Right: Minimal Centered White Editorial Panel */}
                    <div className="flex flex-col items-center justify-center text-center px-6 py-9 sm:px-10 sm:py-12 lg:px-14 bg-[#FDFEFD]">
                      <Link
                        href={`/build-your-trip?package=${card.packageId}`}
                        tabIndex={copyIdx !== 1 ? -1 : undefined}
                        className="hover:text-[#A0762A] transition-colors"
                      >
                        <h3 className="font-display text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight text-[#093C2F] leading-snug text-balance">
                          {title}
                        </h3>
                      </Link>

                      {/* Duration Pill Badge */}
                      <span className="mt-3 inline-flex items-center px-4 py-1 rounded-full border border-[#093C2F]/18 text-[11px] sm:text-xs font-medium text-[#093C2F]/80">
                        {duration}
                      </span>

                      {/* Clean Route Summary */}
                      <p className="mt-5 text-sm sm:text-[15px] text-[#093C2F]/75 leading-relaxed max-w-sm text-pretty">
                        {route}
                      </p>

                      {/* Highlighted Price Lockup */}
                      <div className="mt-5 inline-flex items-baseline gap-2 px-5 py-2 rounded-full bg-[#C79940]/12 border border-[#C79940]/40">
                        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#A0762A]/85">
                          {t("from")}
                        </span>
                        <span className="font-display text-xl sm:text-2xl font-extrabold tabular-nums tracking-tight text-[#A0762A]">
                          {priceLabel}
                        </span>
                        <span className="text-[11px] font-medium text-[#093C2F]/60">
                          {t("perTrip")}
                        </span>
                      </div>

                      {/* Outlined Pill CTA with Golden Circle Arrow */}
                      <button
                        type="button"
                        tabIndex={copyIdx !== 1 ? -1 : undefined}
                        onClick={() => handleEnquire(card)}
                        className="group/btn mt-6 inline-flex items-center gap-5 pl-6 pr-1.5 py-1.5 rounded-full border border-[#093C2F]/18 bg-[#FDFEFD] hover:border-[#A0762A] text-[11px] font-bold uppercase tracking-[0.14em] text-[#093C2F] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{t("enquire")}</span>
                        <span className="w-9 h-9 rounded-full bg-[#A0762A] group-hover/btn:bg-[#C79940] text-[#FDFEFD] flex items-center justify-center transition-colors">
                          <ArrowRightIcon className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
                        </span>
                      </button>
                    </div>
                  </article>
                );
              }),
            )}
          </div>
        </div>

        {/* Bottom Progress Dots + Larger Mobile Arrows */}
        <div className="w-full max-w-[1280px] mx-auto px-4 md:px-6 mt-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Featured packages">
            {FEATURED_CARDS.map((card, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={card.packageId}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={t(`cards.${card.key}.title`)}
                  onClick={() => scrollToLogical(idx)}
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-300 cursor-pointer ${
                    selected
                      ? "w-8 bg-[#093C2F]"
                      : "w-1.5 bg-[#A0762A]/35 hover:bg-[#A0762A]"
                  }`}
                />
              );
            })}
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Previous package"
              className="w-11 h-11 rounded-full border border-[#093C2F]/20 text-[#093C2F] hover:bg-[#093C2F]/6 active:scale-95 flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronLeftIcon className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label="Next package"
              className="w-11 h-11 rounded-full border border-[#093C2F]/20 text-[#093C2F] hover:bg-[#093C2F]/6 active:scale-95 flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronRightIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        <p className="w-full max-w-[1280px] mx-auto px-4 md:px-6 mt-3 text-[11px] text-[#093C2F]/55">
          {t("footnote")}
        </p>
      </div>
    </section>
  );
}
