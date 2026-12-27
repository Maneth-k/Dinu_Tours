"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useAppState } from "@/context/AppStateContext";
import { HERO_FIRST_IMAGE } from "@/components/layout/SplashScreen";
import { ArrowRightIcon, CompassIcon } from "@/components/ui/Icons";

type HeroSlideId = "down-south" | "ella" | "anuradhapura" | "mirissa-cape" | "pinnawala";

interface HeroSlideConfig {
  id: HeroSlideId;
  num: string;
  img: string;
  alt: string;
  presetId: string;
}

const HERO_SLIDES: HeroSlideConfig[] = [
  {
    id: "down-south",
    num: "01",
    img: HERO_FIRST_IMAGE,
    alt: "Aerial golden-hour view of Mirissa bay and palm-lined southern coastline in Sri Lanka",
    presetId: "south-coast-yala",
  },
  {
    id: "ella",
    num: "02",
    img: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
    alt: "Blue highland train crossing the Nine Arch Bridge surrounded by lush hills in Ella",
    presetId: "misty-ella",
  },
  {
    id: "anuradhapura",
    num: "03",
    img: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
    alt: "Whitewashed Ruwanwelisaya stupa rising above palms in Anuradhapura, Sri Lanka",
    presetId: "cultural-triangle",
  },
  {
    id: "mirissa-cape",
    num: "04",
    img: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
    alt: "Palm grove headland overlooking turquoise ocean waves at Coconut Tree Hill, Mirissa",
    presetId: "south-coast-yala",
  },
  {
    id: "pinnawala",
    num: "05",
    img: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
    alt: "Herd of elephants wading and bathing in a sunlit river in Sri Lanka",
    presetId: "heritage-kandy",
  },
];

const AUTO_ADVANCE_MS = 6500;

export function HeroSection() {
  const locale = useLocale();
  const t = useTranslations("hero");
  const isSinhala = locale === "si";
  const { splashDone } = useAppState();
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  const activeSlide = HERO_SLIDES[current];
  const isBookmarked = bookmarkedIds.includes(activeSlide.id);

  const activeTitle = t(`slides.${activeSlide.id}.title`);
  const activeBadge = t(`slides.${activeSlide.id}.badge`);
  const activeRegion = t(`slides.${activeSlide.id}.region`);
  const activeDesc = t(`slides.${activeSlide.id}.desc`);

  const goToSlide = useCallback((idx: number) => {
    setCurrent((idx + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  const toggleBookmark = useCallback(() => {
    setBookmarkedIds((prev) =>
      prev.includes(activeSlide.id)
        ? prev.filter((id) => id !== activeSlide.id)
        : [...prev, activeSlide.id],
    );
  }, [activeSlide.id]);

  useEffect(() => {
    if (!splashDone || isPaused) return;
    const timer = window.setInterval(() => {
      setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [splashDone, isPaused]);

  return (
    <section
      id="top"
      aria-label={t("sectionAria")}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[#0D261C] text-[#F7F1E5]"
    >
      {/* Background Photography Layer */}
      <div className="absolute inset-0 z-0">
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === current;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <Image
                src={slide.img}
                alt={slide.alt}
                fill
                priority={idx === 0}
                sizes="100vw"
                className={`object-cover object-center transition-transform duration-[1600ms] ease-out ${
                  isActive ? "scale-100" : "scale-105"
                }`}
              />
            </div>
          );
        })}

        {/* Directional Forest Green Scrims (60% Dominant) */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
            splashDone ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "linear-gradient(90deg, rgba(13, 38, 28, 0.88) 0%, rgba(13, 38, 28, 0.58) 44%, rgba(13, 38, 28, 0.16) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
            splashDone ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "linear-gradient(180deg, rgba(13, 38, 28, 0.58) 0%, rgba(13, 38, 28, 0.08) 32%, rgba(13, 38, 28, 0.22) 65%, rgba(13, 38, 28, 0.92) 100%)",
          }}
        />
      </div>

      {/* HERO EDITORIAL STAGE */}
      <div
        className={`relative z-20 flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 pt-24 pb-6 flex flex-col justify-between transition-[transform,opacity] duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          splashDone
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-6 scale-[0.97] pointer-events-none"
        }`}
      >
        {/* Top-Right Slide Counter */}
        <div className="flex justify-end">
          <div className="inline-flex items-baseline gap-1.5 px-4 py-2 rounded-2xl bg-[#0D261C]/80 backdrop-blur-md border border-[#EFE6D5]/15 shadow-lg tabular-nums overflow-hidden">
            <span
              key={`num-${activeSlide.id}-${splashDone ? "in" : "idle"}`}
              className={`font-display font-extrabold text-3xl text-[#F7F1E5] leading-none ${
                splashDone ? "hero-counter-flip" : ""
              }`}
            >
              {activeSlide.num}
            </span>
            <span className="text-xs font-medium text-[#C8D3CD]">/ 0{HERO_SLIDES.length}</span>
          </div>
        </div>

        {/* Lower-Left Headline + Actions & Lower-Right Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-4 pb-2">
          {/* Left Editorial Copy & CTAs */}
          <div className="max-w-2xl flex flex-col items-start gap-3.5">
            {/* Eyebrow Badge + Location Tag */}
            <div
              key={`meta-${activeSlide.id}-${splashDone ? "in" : "idle"}`}
              className="flex flex-wrap items-center gap-2.5"
            >
              <span
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#F7F1E5] text-[#0D261C] text-xs font-medium tracking-widest uppercase shadow-md whitespace-nowrap ${
                  splashDone ? "hero-text-rise" : ""
                }`}
                style={splashDone ? { animationDelay: "40ms" } : undefined}
              >
                <span className="w-2 h-2 rounded-full bg-[#D4A017]" />
                <span>{activeBadge}</span>
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#0D261C]/85 backdrop-blur-md border border-[#EFE6D5]/20 text-[#F7F1E5] text-xs font-medium tracking-wider uppercase whitespace-nowrap ${
                  splashDone ? "hero-text-rise" : ""
                }`}
                style={splashDone ? { animationDelay: "110ms" } : undefined}
              >
                <svg
                  className="w-3.5 h-3.5 text-[#E09F3E]"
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
                <span>{activeRegion}</span>
              </span>
            </div>

            {/* Massive Display Title with Kinetic Reveal (word-level for Sinhala to preserve OpenType shaping) */}
            <h1
              key={`title-${activeSlide.id}-${activeTitle}-${splashDone ? "in" : "idle"}`}
              aria-label={activeTitle}
              className={`font-display font-extrabold uppercase tracking-tight text-[#F7F1E5] drop-shadow-[0_12px_32px_rgba(13,38,28,0.65)] ${
                isSinhala
                  ? "leading-[1.15] text-[40px] sm:text-[56px] lg:text-[74px]"
                  : "leading-none text-[46px] sm:text-[68px] lg:text-[88px]"
              }`}
            >
              {activeTitle.split(" ").map((word, wordIdx, words) => {
                const startOffset = words
                  .slice(0, wordIdx)
                  .reduce((sum, prevWord) => sum + prevWord.length, 0);
                return (
                  <span
                    key={`${word}-${wordIdx}`}
                    aria-hidden="true"
                    className="inline-block whitespace-nowrap mr-[0.26em] last:mr-0"
                  >
                    {isSinhala ? (
                      <span className="inline-block overflow-hidden align-bottom py-[0.08em] -my-[0.08em]">
                        <span
                          className={splashDone ? "hero-char-reveal" : "inline-block opacity-0"}
                          style={
                            splashDone
                              ? { animationDelay: `${80 + wordIdx * 90}ms` }
                              : undefined
                          }
                        >
                          {word}
                        </span>
                      </span>
                    ) : (
                      Array.from(word).map((char, cIdx) => {
                        const globalIdx = startOffset + cIdx;
                        return (
                          <span
                            key={`${char}-${cIdx}`}
                            className="inline-block overflow-hidden align-bottom py-[0.04em] -my-[0.04em]"
                          >
                            <span
                              className={splashDone ? "hero-char-reveal" : "inline-block opacity-0"}
                              style={
                                splashDone
                                  ? { animationDelay: `${60 + globalIdx * 28}ms` }
                                  : undefined
                              }
                            >
                              {char}
                            </span>
                          </span>
                        );
                      })
                    )}
                  </span>
                );
              })}
            </h1>

            {/* Concise 2-Line Editorial Copy */}
            <p
              key={`desc-${activeSlide.id}-${splashDone ? "in" : "idle"}`}
              className={`text-base sm:text-lg font-normal text-[#EFE6D5] leading-relaxed max-w-xl text-pretty ${
                splashDone ? "hero-text-rise" : ""
              }`}
              style={splashDone ? { animationDelay: "220ms" } : undefined}
            >
              {activeDesc}
            </p>

            {/* Primary + Secondary CTA Row */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/build-your-trip?preset=${activeSlide.presetId}`}
                className="inline-flex items-center gap-3 pl-6 pr-2.5 py-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-sm font-semibold shadow-lg transition-colors whitespace-nowrap"
              >
                <span>{t("exploreDestination")}</span>
                <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
                  <ArrowRightIcon className="w-4 h-4" />
                </span>
              </Link>

              <Link
                href="/packages"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#0D261C]/85 hover:bg-[#15382A] backdrop-blur-md border border-[#EFE6D5]/25 text-[#F7F1E5] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <CompassIcon className="w-4 h-4 text-[#E09F3E]" />
                <span>{t("discoverTours")}</span>
              </Link>

              <button
                type="button"
                onClick={toggleBookmark}
                aria-pressed={isBookmarked}
                aria-label={isBookmarked ? t("removeDestination") : t("saveDestination")}
                className={`w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors cursor-pointer ${
                  isBookmarked
                    ? "bg-[#D4A017] border-[#D4A017] text-[#0D261C]"
                    : "bg-[#0D261C]/85 hover:bg-[#15382A] border-[#EFE6D5]/25 text-[#F7F1E5] hover:border-[#E09F3E]"
                }`}
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill={isBookmarked ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1Z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Right Carousel Controls */}
          <div className="flex items-center gap-2.5 self-start lg:self-end">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? t("playShowcase") : t("pauseShowcase")}
              className="w-11 h-11 rounded-full bg-[#0D261C]/85 hover:bg-[#15382A] backdrop-blur-md border border-[#EFE6D5]/20 text-[#F7F1E5] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPaused ? (
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="7 5 19 12 7 19 7 5" />
                </svg>
              ) : (
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              )}
            </button>
            <button
              type="button"
              onClick={() => goToSlide(current - 1)}
              aria-label={t("prevDestination")}
              className="w-11 h-11 rounded-full bg-[#0D261C]/85 hover:bg-[#15382A] backdrop-blur-md border border-[#EFE6D5]/20 text-[#F7F1E5] flex items-center justify-center transition-colors cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => goToSlide(current + 1)}
              aria-label={t("nextDestination")}
              className="w-11 h-11 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] flex items-center justify-center shadow-lg transition-colors cursor-pointer"
            >
              <svg
                className="w-5 h-5"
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
            </button>
          </div>
        </div>
      </div>

      {/* BOTTOM DOCKED DESTINATION BAR */}
      <div
        className={`relative z-30 w-full flex justify-center px-2 sm:px-4 transition-all duration-[900ms] delay-100 ease-out ${
          splashDone ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
        }`}
      >
        <div className="w-full max-w-[1120px] bg-white text-[#15382A] rounded-t-2xl sm:rounded-t-3xl shadow-[0_-16px_40px_rgba(13,38,28,0.34)] border-x border-t border-[#D4C4A8]/80 px-3 py-2.5 sm:px-6 sm:py-3 flex items-center justify-between gap-4 sm:gap-5">
          {/* 5 Interactive Destination Thumbnails */}
          <div
            className="flex-1 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 lg:grid lg:grid-cols-[0.95fr_1.1fr_0.95fr_0.85fr_1.2fr] lg:gap-3"
            role="tablist"
            aria-label={t("sectionAria")}
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === current;
              const label = t(`slides.${slide.id}.tabLabel`);
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => goToSlide(idx)}
                  className="flex group relative pt-1.5 lg:pt-2 text-left items-center gap-2.5 cursor-pointer"
                >
                  <span
                    className={`absolute top-0 left-0 right-0 h-0.5 rounded-full origin-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? "bg-[#D4A017] scale-x-100 opacity-100"
                        : "bg-[#D4C4A8] scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-100"
                    }`}
                  />
                  <span
                    className={`hidden lg:block relative w-12 h-9 rounded-lg overflow-hidden shrink-0 transition-all duration-300 ${
                      isActive ? "border-2 border-[#D4A017] scale-[1.03]" : "border border-[#D4C4A8]"
                    }`}
                  >
                    <Image
                      src={slide.img}
                      alt={label}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`hidden lg:block text-xs font-medium tabular-nums transition-all duration-300 ${
                        isActive ? "text-[#15382A] translate-x-0.5" : "text-[#465C50]"
                      }`}
                    >
                      {slide.num}
                    </span>
                    <span
                      className={`block text-[11px] sm:text-xs lg:text-[13px] font-semibold uppercase tracking-wide whitespace-nowrap truncate transition-all duration-300 ${
                        isActive
                          ? "text-[#0D261C] lg:translate-x-0.5"
                          : "text-[#15382A]/75 group-hover:text-[#15382A]"
                      }`}
                    >
                      {label}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Scroll Indicator (hidden on mobile screens) */}
          <div className="hidden sm:flex items-center gap-3 shrink-0 pl-4 border-l border-[#D4C4A8]">
            <a
              href="#home-next-section"
              className="inline-flex items-center gap-2 text-xs font-medium tracking-widest text-[#15382A] hover:text-[#7A4E00] uppercase transition-colors whitespace-nowrap"
            >
              <span>{t("scroll")}</span>
              <span className="w-8 h-8 rounded-full border border-[#D4C4A8] flex items-center justify-center">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
