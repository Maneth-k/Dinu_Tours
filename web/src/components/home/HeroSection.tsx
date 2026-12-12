"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAppState } from "@/context/AppStateContext";
import { HERO_FIRST_IMAGE } from "@/components/layout/SplashScreen";
import { ArrowRightIcon, CompassIcon } from "@/components/ui/Icons";

interface HeroSlide {
  id: string;
  num: string;
  tabLabel: string;
  badge: string;
  region: string;
  title: string;
  desc: string;
  img: string;
  alt: string;
  presetId: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "down-south",
    num: "01",
    tabLabel: "Down South",
    badge: "Golden Coastline · Southern Province",
    region: "Mirissa & Southern Coast",
    title: "DOWN SOUTH",
    desc: "Sail turquoise bays at dawn, spot blue whales off Mirissa, and wander sunlit palm headlands and Dutch-colonial ramparts along the Indian Ocean.",
    img: HERO_FIRST_IMAGE,
    alt: "Aerial golden-hour view of Mirissa bay and palm-lined southern coastline in Sri Lanka",
    presetId: "south-coast-yala",
  },
  {
    id: "ella",
    num: "02",
    tabLabel: "Ella",
    badge: "Emerald Tea Country · Hill Country",
    region: "Ella Highlands",
    title: "ELLA",
    desc: "Ride the iconic blue highland train across the Nine Arch Bridge and wake above misty tea estates and cloud-kissed ridge trails.",
    img: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
    alt: "Blue highland train crossing the Nine Arch Bridge surrounded by lush hills in Ella",
    presetId: "misty-ella",
  },
  {
    id: "anuradhapura",
    num: "03",
    tabLabel: "Anuradhapura",
    badge: "Sacred Ancient City · 4th Century BC",
    region: "Cultural Triangle",
    title: "ANURADHAPURA",
    desc: "Cycle between towering whitewashed stupas, ancient stone reservoirs, and the sacred Bodhi tree bathed in quiet morning light.",
    img: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
    alt: "Whitewashed Ruwanwelisaya stupa rising above palms in Anuradhapura, Sri Lanka",
    presetId: "cultural-triangle",
  },
  {
    id: "mirissa-cape",
    num: "04",
    tabLabel: "Palm Cape",
    badge: "Ocean Lookout · Coconut Tree Hill",
    region: "Mirissa Headland",
    title: "PALM CAPE",
    desc: "Stand beneath swaying coconut palms on red-earth cliffs overlooking rolling turquoise surf and uninterrupted Indian Ocean horizons.",
    img: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
    alt: "Palm grove headland overlooking turquoise ocean waves at Coconut Tree Hill, Mirissa",
    presetId: "south-coast-yala",
  },
  {
    id: "pinnawala",
    num: "05",
    tabLabel: "Pinnawala",
    badge: "Wild Heritage · River Sanctuary",
    region: "Central Highlands",
    title: "PINNAWALA",
    desc: "Watch herds of Asian elephants gather and bathe along sunlit river rocks on your scenic drive from Colombo into Sri Lanka's hill country.",
    img: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
    alt: "Herd of elephants wading and bathing in a sunlit river in Sri Lanka",
    presetId: "heritage-kandy",
  },
];

const AUTO_ADVANCE_MS = 6500;

export function HeroSection() {
  const { splashDone } = useAppState();
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  const activeSlide = HERO_SLIDES[current];
  const isBookmarked = bookmarkedIds.includes(activeSlide.id);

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

  // Auto-advance showcase only after the splash screen has handed off cleanly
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
      aria-label="Featured Sri Lanka Destinations"
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[#091A2B] text-[#FAF6EE]"
    >
      {/* Background Photography Layer with Cross-Fade & Gentle Entry Settle */}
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

        {/* Directional Navy Scrims — fade in only after the splash title portal reveals the Hero image */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
            splashDone ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "linear-gradient(90deg, rgba(9, 26, 43, 0.86) 0%, rgba(9, 26, 43, 0.56) 44%, rgba(9, 26, 43, 0.14) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
            splashDone ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "linear-gradient(180deg, rgba(9, 26, 43, 0.58) 0%, rgba(9, 26, 43, 0.05) 32%, rgba(9, 26, 43, 0.18) 65%, rgba(9, 26, 43, 0.92) 100%)",
          }}
        />
      </div>

      {/* HERO EDITORIAL STAGE — glides forward ONLY after the splash portal finishes opening */}
      <div
        className={`relative z-20 flex-1 w-full max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 pt-24 sm:pt-28 pb-8 flex flex-col justify-between transition-[transform,opacity] duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          splashDone ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-6 scale-[0.97] pointer-events-none"
        }`}
      >
        {/* Top-Right Slide Counter */}
        <div className="flex justify-end">
          <div className="inline-flex items-baseline gap-1.5 px-4 py-2 rounded-2xl bg-[#091A2B]/75 backdrop-blur-md border border-[#FAF6EE]/15 shadow-lg tabular-nums">
            <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#FAF6EE] leading-none">
              {activeSlide.num}
            </span>
            <span className="text-xs font-medium text-[#B8C7D9]">/ 0{HERO_SLIDES.length}</span>
          </div>
        </div>

        {/* Lower-Left Headline + Actions & Lower-Right Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pt-10 pb-3">
          {/* Left Editorial Copy & CTAs */}
          <div className="max-w-2xl flex flex-col items-start gap-5">
            {/* Eyebrow Badge + Location Tag */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#FAF6EE] text-[#091A2B] text-xs font-medium tracking-widest uppercase shadow-md whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-[#F26449]" />
                <span>{activeSlide.badge}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#091A2B]/80 backdrop-blur-md border border-[#FAF6EE]/20 text-[#FAF6EE] text-xs font-medium tracking-wider uppercase whitespace-nowrap">
                <svg
                  className="w-3.5 h-3.5 text-[#F26449]"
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
                <span>{activeSlide.region}</span>
              </span>
            </div>

            {/* Massive Display Title */}
            <h1 className="font-display font-extrabold uppercase tracking-tight leading-none text-[#FAF6EE] text-[48px] sm:text-[76px] lg:text-[108px] drop-shadow-[0_12px_32px_rgba(9,26,43,0.65)]">
              {activeSlide.title}
            </h1>

            {/* Concise 2-Line Editorial Copy */}
            <p className="text-base sm:text-lg font-normal text-[#E8E0D0] leading-relaxed max-w-xl text-pretty">
              {activeSlide.desc}
            </p>

            {/* Primary + Secondary CTA Row */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/build-your-trip?preset=${activeSlide.presetId}`}
                className="inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-[#F26449] hover:bg-[#D94E34] text-[#091A2B] text-sm font-semibold shadow-lg transition-colors whitespace-nowrap"
              >
                <span>Explore Destination</span>
                <span className="w-8 h-8 rounded-full bg-[#FAF6EE] text-[#091A2B] flex items-center justify-center">
                  <ArrowRightIcon className="w-4 h-4" />
                </span>
              </Link>

              <Link
                href="/packages"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#091A2B]/80 hover:bg-[#0F2942] backdrop-blur-md border border-[#FAF6EE]/25 text-[#FAF6EE] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <CompassIcon className="w-4 h-4 text-[#F26449]" />
                <span>Discover Tours</span>
              </Link>

              <button
                type="button"
                onClick={toggleBookmark}
                aria-pressed={isBookmarked}
                aria-label={isBookmarked ? "Remove destination from saved list" : "Save destination to itinerary"}
                className={`w-12 h-12 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors cursor-pointer ${
                  isBookmarked
                    ? "bg-[#F26449] border-[#F26449] text-[#091A2B]"
                    : "bg-[#091A2B]/80 hover:bg-[#0F2942] border-[#FAF6EE]/25 text-[#FAF6EE] hover:border-[#F26449]"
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
              aria-label={isPaused ? "Play destination showcase" : "Pause destination showcase"}
              className="w-11 h-11 rounded-full bg-[#091A2B]/80 hover:bg-[#0F2942] backdrop-blur-md border border-[#FAF6EE]/20 text-[#FAF6EE] flex items-center justify-center transition-colors cursor-pointer"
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
              aria-label="Previous destination"
              className="w-11 h-11 rounded-full bg-[#091A2B]/80 hover:bg-[#0F2942] backdrop-blur-md border border-[#FAF6EE]/20 text-[#FAF6EE] flex items-center justify-center transition-colors cursor-pointer"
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
              aria-label="Next destination"
              className="w-11 h-11 rounded-full bg-[#F26449] hover:bg-[#D94E34] text-[#091A2B] flex items-center justify-center shadow-lg transition-colors cursor-pointer"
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

      {/* BOTTOM DESTINATION THUMBNAIL DOCK */}
      <div
        className={`relative z-30 w-full bg-[#091A2B]/90 backdrop-blur-md border-t border-[#FAF6EE]/10 transition-all duration-[900ms] delay-100 ease-out ${
          splashDone ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 py-3.5 flex items-center justify-between gap-6">
          {/* 5 Interactive Destination Thumbnails */}
          <div
            className="flex-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
            role="tablist"
            aria-label="Featured Sri Lanka destinations"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === current;
              const visibilityClass =
                idx >= 3 ? "hidden lg:flex" : idx === 2 ? "hidden sm:flex" : "flex";
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => goToSlide(idx)}
                  className={`${visibilityClass} group relative pt-2 text-left items-center gap-3 transition-opacity cursor-pointer ${
                    isActive ? "opacity-100" : "opacity-70 hover:opacity-100"
                  }`}
                >
                  <span
                    className={`absolute top-0 left-0 right-0 h-0.5 rounded-full transition-colors ${
                      isActive ? "bg-[#F26449]" : "bg-transparent group-hover:bg-[#FAF6EE]/25"
                    }`}
                  />
                  <span
                    className={`relative w-14 h-10 rounded-lg overflow-hidden border shrink-0 transition-colors ${
                      isActive ? "border-[#F26449]" : "border-[#FAF6EE]/20"
                    }`}
                  >
                    <Image
                      src={slide.img}
                      alt={slide.tabLabel}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block text-xs font-medium tabular-nums transition-colors ${
                        isActive ? "text-[#F26449]" : "text-[#B8C7D9]"
                      }`}
                    >
                      {slide.num}
                    </span>
                    <span className="block text-sm font-semibold text-[#FAF6EE] uppercase tracking-wide whitespace-nowrap truncate">
                      {slide.tabLabel}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Scroll Indicator */}
          <div className="hidden sm:flex items-center shrink-0 pl-4 border-l border-[#FAF6EE]/10">
            <a
              href="#home-next-section"
              className="inline-flex items-center gap-2.5 text-xs font-medium tracking-widest text-[#B8C7D9] hover:text-[#FAF6EE] uppercase transition-colors whitespace-nowrap"
            >
              <span>Scroll</span>
              <span className="w-8 h-8 rounded-full border border-[#FAF6EE]/20 flex items-center justify-center">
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
