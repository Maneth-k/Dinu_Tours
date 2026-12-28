"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useAppState } from "@/context/AppStateContext";
import { DESTINATIONS, ROUTE_PRESETS } from "@/data/destinations";
import { PACKAGES } from "@/data/packages";
import { ArrowRightIcon, CheckIcon, SlidersIcon } from "@/components/ui/Icons";

type BlendPresetId = "udawalawe-safari" | "south-coast-yala" | "east-beach-escape";
type VibeChipKey = "beach" | "hill" | "hiking" | "adventure" | "wildlife" | "family";

interface BlendChip {
  num: string;
  vibeKey: VibeChipKey;
}

interface SpotlightBlend {
  presetId: BlendPresetId;
  chips: BlendChip[];
  stops: string[];
  distanceKm: number;
  estimateLkr: number;
  backdropImg: string;
  backdropAlt: string;
  backdropPosition: string;
}

const SPOTLIGHT_BLENDS: SpotlightBlend[] = [
  {
    presetId: "udawalawe-safari",
    chips: [
      { num: "02", vibeKey: "hill" },
      { num: "05", vibeKey: "wildlife" },
      { num: "01", vibeKey: "beach" },
    ],
    stops:
      ROUTE_PRESETS.find((r) => r.id === "udawalawe-safari")?.stops ?? [
        "colombo",
        "ella",
        "udawalawe",
        "mirissa",
      ],
    distanceKm: ROUTE_PRESETS.find((r) => r.id === "udawalawe-safari")?.distanceKm ?? 365,
    estimateLkr:
      PACKAGES.find((p) => p.presetId === "udawalawe-safari")?.startingLkr ?? 96500,
    backdropImg: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
    backdropAlt: "Blue highland train crossing the Nine Arch Bridge in lush Sri Lankan hills",
    backdropPosition: "object-center",
  },
  {
    presetId: "south-coast-yala",
    chips: [
      { num: "06", vibeKey: "family" },
      { num: "01", vibeKey: "beach" },
      { num: "05", vibeKey: "wildlife" },
    ],
    stops:
      ROUTE_PRESETS.find((r) => r.id === "south-coast-yala")?.stops ?? [
        "colombo",
        "galle",
        "mirissa",
        "yala",
      ],
    distanceKm: ROUTE_PRESETS.find((r) => r.id === "south-coast-yala")?.distanceKm ?? 395,
    estimateLkr:
      PACKAGES.find((p) => p.presetId === "south-coast-yala")?.startingLkr ?? 118500,
    backdropImg: "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg",
    backdropAlt: "Golden-hour aerial view of Mirissa Bay and palm-lined southern Sri Lanka coastline",
    backdropPosition: "object-center",
  },
  {
    presetId: "east-beach-escape",
    chips: [
      { num: "03", vibeKey: "hiking" },
      { num: "04", vibeKey: "adventure" },
      { num: "01", vibeKey: "beach" },
    ],
    stops:
      ROUTE_PRESETS.find((r) => r.id === "east-beach-escape")?.stops ?? [
        "colombo",
        "ella",
        "arugam-bay",
      ],
    distanceKm: ROUTE_PRESETS.find((r) => r.id === "east-beach-escape")?.distanceKm ?? 410,
    estimateLkr:
      PACKAGES.find((p) => p.presetId === "east-beach-escape")?.startingLkr ?? 124000,
    backdropImg: "/imgs/hiking.jpg",
    backdropAlt: "Hiker standing before a misty waterfall surrounded by dark cliffs in Sri Lanka",
    backdropPosition: "object-[40%_45%]",
  },
];

interface MapPinCoord {
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  labelW: number;
}

/** Coordinates mapped to web/public/imgs/Gemini_Generated_Image_8f3fa251d7c9a351.jpeg (1000x1000 normalized). */
const ILLUSTRATED_MAP_COORDS: Record<string, MapPinCoord> = {
  colombo: { x: 342, y: 702, labelX: 108, labelY: 675, labelW: 204 },
  galle: { x: 392, y: 876, labelX: 186, labelY: 849, labelW: 176 },
  mirissa: { x: 468, y: 906, labelX: 500, labelY: 882, labelW: 192 },
  ella: { x: 574, y: 708, labelX: 502, labelY: 620, labelW: 144 },
  udawalawe: { x: 540, y: 796, labelX: 574, labelY: 769, labelW: 244 },
  yala: { x: 678, y: 810, labelX: 712, labelY: 783, labelW: 156 },
  "arugam-bay": { x: 728, y: 716, labelX: 682, labelY: 626, labelW: 268 },
  kandy: { x: 486, y: 612, labelX: 280, labelY: 585, labelW: 176 },
  "nuwara-eliya": { x: 520, y: 688, labelX: 256, labelY: 661, labelW: 240 },
  sigiriya: { x: 514, y: 462, labelX: 294, labelY: 435, labelW: 192 },
  anuradhapura: { x: 432, y: 386, labelX: 162, labelY: 359, labelW: 244 },
  trincomalee: { x: 604, y: 326, labelX: 634, labelY: 299, labelW: 246 },
};

/** Build a smooth Catmull-Rom-style cubic Bezier SVG path through ordered stop points. */
function buildSmoothRoutePath(points: Array<{ x: number; y: number }>): string {
  if (points.length < 2) return "";
  if (points.length === 2) {
    const [a, b] = points;
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2 - 22;
    return `M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

export function CustomTripSpotlight() {
  const t = useTranslations("customSpotlight");
  const tVibes = useTranslations("vibes");
  const { formatPrice } = useAppState();

  const runwayRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const bgParallaxRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [blendIndex, setBlendIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [animatedPriceLkr, setAnimatedPriceLkr] = useState(SPOTLIGHT_BLENDS[0].estimateLkr);

  const activeBlend = SPOTLIGHT_BLENDS[blendIndex] ?? SPOTLIGHT_BLENDS[0];

  const resolvedStops = useMemo(
    () =>
      activeBlend.stops
        .map((id) => DESTINATIONS.find((d) => d.id === id))
        .filter((d): d is (typeof DESTINATIONS)[number] => Boolean(d)),
    [activeBlend.stops],
  );

  const routePathD = useMemo(
    () =>
      buildSmoothRoutePath(
        resolvedStops.map((s) => {
          const c = ILLUSTRATED_MAP_COORDS[s.id];
          return c ? { x: c.x, y: c.y } : { x: s.mapX * 1.9, y: s.mapY * 1.7 };
        }),
      ),
    [resolvedStops],
  );

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Pause auto-loop when browser tab is hidden
  useEffect(() => {
    const onVisibility = () => setIsTabHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Only loop while section is visible in the viewport
  useEffect(() => {
    const node = runwayRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.08 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Scroll-scrubbed symmetric expansion: compact centered card -> full-screen fixed viewport
  useEffect(() => {
    const runway = runwayRef.current;
    const frame = frameRef.current;
    if (!runway || !frame) return;

    const applyVisualState = (progress: number) => {
      const vw = window.innerWidth;
      const isDesktop = vw >= 1024;
      const eased = smoothstep(progress);

      // Start as a clearly compact rounded card and expand symmetrically on both sides to full-screen
      const startScale = isDesktop ? 0.78 : 0.89;
      const scale = startScale + (1 - startScale) * eased;

      // Subtle additional horizontal side-trim on wide screens without ever touching inner max-w content
      const extraSideInset = isDesktop
        ? Math.max(0, Math.min(vw * 0.06, (vw - 1220) / 2)) * (1 - eased)
        : 0;

      const radius = (isDesktop ? 32 : 28) * (1 - eased);
      const borderAlpha = 0.52 * (1 - eased);
      const shadowAlpha = 0.28 * (1 - eased);

      frame.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`;
      frame.style.borderRadius = `${radius.toFixed(2)}px`;
      frame.style.clipPath =
        extraSideInset > 0.5
          ? `inset(0px ${extraSideInset.toFixed(1)}px 0px ${extraSideInset.toFixed(1)}px round ${radius.toFixed(1)}px)`
          : "none";
      frame.style.borderColor = `rgba(212, 160, 23, ${borderAlpha.toFixed(3)})`;
      frame.style.boxShadow =
        shadowAlpha > 0.01
          ? `0 30px 72px rgba(13, 38, 28, ${shadowAlpha.toFixed(3)})`
          : "none";

      // Cinema-style gentle backdrop pullback as the card opens to full screen
      if (bgParallaxRef.current) {
        const bgScale = 1.12 - 0.12 * eased;
        bgParallaxRef.current.style.transform = `translate3d(0, 0, 0) scale(${bgScale.toFixed(4)})`;
      }

      // Subtle content lift as it settles into full screen
      if (contentRef.current) {
        const yLift = (1 - eased) * (isDesktop ? 14 : 8);
        contentRef.current.style.transform = `translate3d(0, ${yLift.toFixed(2)}px, 0)`;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${eased.toFixed(4)})`;
        progressBarRef.current.style.opacity = progress > 0.02 && progress < 0.995 ? "1" : "0";
      }
    };

    if (prefersReducedMotion) {
      applyVisualState(1);
      return;
    }

    const computeTargetProgress = () => {
      const rect = runway.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const isDesktop = window.innerWidth >= 1024;

      // Desktop: begins compact as section enters, expands smoothly as sticky pins, locks at 1.0 full-screen
      // Mobile: starts compact on approach and reaches full edge-to-edge width cleanly near top of viewport
      const startTop = isDesktop ? vh * 0.72 : vh * 0.78;
      const endTop = isDesktop ? -vh * 0.34 : vh * 0.08;
      return clamp01((startTop - rect.top) / (startTop - endTop));
    };

    let currentP = computeTargetProgress();
    let targetP = currentP;
    let rafId: number | null = null;
    let lastNow = performance.now();

    applyVisualState(currentP);

    const animate = (now: number) => {
      const dt = Math.min(Math.max((now - lastNow) / 1000, 0), 0.05);
      lastNow = now;

      // Exponential damping turns stepped mouse-wheel ticks into liquid-smooth motion
      const factor = 1 - Math.exp(-11 * dt);
      currentP += (targetP - currentP) * factor;

      if (Math.abs(targetP - currentP) < 0.0005) {
        currentP = targetP;
        applyVisualState(currentP);
        rafId = null;
        return;
      }

      applyVisualState(currentP);
      rafId = window.requestAnimationFrame(animate);
    };

    const scheduleUpdate = () => {
      targetP = computeTargetProgress();
      if (rafId === null) {
        lastNow = performance.now();
        rafId = window.requestAnimationFrame(animate);
      }
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [prefersReducedMotion]);

  // Auto-cycle through blends every 5.6 seconds
  useEffect(() => {
    if (!inView || isPaused || isTabHidden || prefersReducedMotion) return;
    const timer = window.setTimeout(() => {
      setBlendIndex((prev) => (prev + 1) % SPOTLIGHT_BLENDS.length);
    }, 5600);
    return () => window.clearTimeout(timer);
  }, [blendIndex, inView, isPaused, isTabHidden, prefersReducedMotion]);

  // Smooth count-up of live sample estimate when blend changes
  useEffect(() => {
    const target = activeBlend.estimateLkr;
    if (prefersReducedMotion || !inView) {
      const id = window.requestAnimationFrame(() => setAnimatedPriceLkr(target));
      return () => window.cancelAnimationFrame(id);
    }

    const startVal = Math.round(target * 0.72);
    const startTime = performance.now() + 260;
    const duration = 880;
    let rafId = 0;

    const step = (now: number) => {
      if (now < startTime) {
        setAnimatedPriceLkr(startVal);
        rafId = window.requestAnimationFrame(step);
        return;
      }
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = Math.round(startVal + (target - startVal) * eased);
      setAnimatedPriceLkr(next);
      if (p < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeBlend.estimateLkr, inView, prefersReducedMotion]);

  const blendHref = `/build-your-trip?preset=${activeBlend.presetId}`;
  const activeBlendTitle = t(`blends.${activeBlend.presetId}.title`);
  const activeBlendDuration = t(`blends.${activeBlend.presetId}.duration`);

  return (
    <section
      ref={runwayRef}
      aria-labelledby="custom-trip-spotlight-heading"
      className={`relative w-full my-6 md:my-10 ${
        prefersReducedMotion ? "" : "lg:h-[185vh]"
      }`}
    >
      {/* Sticky Full-Screen Stage on Desktop; Natural Full-Bleed Expansion on Mobile */}
      <div
        className={`w-full flex items-center justify-center overflow-x-clip ${
          prefersReducedMotion
            ? "min-h-[100svh]"
            : "lg:sticky lg:top-0 lg:h-[100svh]"
        }`}
      >
        <div
          ref={frameRef}
          className="relative w-full min-h-[100svh] lg:h-full overflow-hidden bg-[#0D261C] text-[#F7F1E5] border border-[#D4A017]/50 flex items-center will-change-transform"
        >
          {/* Synchronized Real Sri Lankan Photographic Backdrop with Cinema Pullback */}
          <div
            ref={bgParallaxRef}
            className="absolute inset-0 z-0 overflow-hidden will-change-transform"
            aria-hidden="true"
          >
            {SPOTLIGHT_BLENDS.map((blend, idx) => {
              const isCurrent = idx === blendIndex;
              return (
                <div
                  key={`bg-${blend.presetId}`}
                  className={`absolute inset-0 transition-opacity duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCurrent ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <Image
                    src={blend.backdropImg}
                    alt={blend.backdropAlt}
                    fill
                    sizes="100vw"
                    className={`object-cover ${blend.backdropPosition} transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isCurrent ? "scale-100" : "scale-105"
                    }`}
                  />
                </div>
              );
            })}

            {/* Editorial Directional Evergreen Scrim - Keeps Left Copy Crisp & Right Scenery Rich */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(105deg, rgba(10, 30, 22, 0.92) 0%, rgba(11, 34, 25, 0.84) 40%, rgba(13, 38, 28, 0.56) 72%, rgba(10, 30, 22, 0.72) 100%)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(10, 30, 22, 0.44) 0%, rgba(10, 30, 22, 0.14) 45%, rgba(10, 30, 22, 0.74) 100%)",
              }}
            />
          </div>

          {/* Crisp Top Gold Hairline */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-[#D4A017] to-transparent opacity-85"
          />

          {/* Faint Static Topographic Contour Texture (top-right corner) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 640 520"
            fill="none"
            className="pointer-events-none absolute -top-12 -right-12 z-[1] w-[520px] h-[440px] opacity-[0.07] text-[#EFE6D5]"
          >
            <path
              d="M110 80 C 210 20, 390 10, 500 95 C 595 168, 610 320, 520 410 C 430 495, 250 485, 145 405 C 45 330, 15 140, 110 80 Z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path
              d="M155 118 C 238 68, 375 62, 462 128 C 538 186, 548 305, 476 378 C 405 448, 265 440, 182 376 C 102 315, 78 164, 155 118 Z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path
              d="M202 158 C 266 118, 362 114, 424 164 C 482 210, 488 292, 434 346 C 380 398, 282 392, 222 344 C 164 298, 144 194, 202 158 Z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path
              d="M250 198 C 292 172, 352 170, 388 202 C 424 234, 426 282, 392 314 C 358 346, 298 344, 260 312 C 224 282, 212 222, 250 198 Z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>

          {/* Centered Editorial Split Content (padded cleanly for floating navbar clearance) */}
          <div
            ref={contentRef}
            className="relative z-10 w-full max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 pt-20 pb-12 sm:pt-24 sm:pb-14 lg:py-24 will-change-transform"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
              {/* Block 1: Left Editorial Headline & Subtitle */}
              <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:self-end flex flex-col items-start">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#15382A] border border-[#EFE6D5]/16 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E09F3E]">
                  <SlidersIcon className="w-3.5 h-3.5" />
                  <span>{t("badge")}</span>
                </span>

                <h2
                  id="custom-trip-spotlight-heading"
                  className="mt-4 font-display text-3xl sm:text-4xl xl:text-[46px] font-extrabold tracking-tight leading-[1.06] text-[#F7F1E5] text-balance"
                >
                  {t("headingLead")}{" "}
                  <span className="text-[#E09F3E]">{t("headingAccent")}</span>
                </h2>

                <p className="mt-3.5 text-sm sm:text-base text-[#C8D3CD] leading-relaxed max-w-md text-pretty">
                  {t("subtitle")}
                </p>
              </div>

              {/* Block 2: Right Live Animated Route Blender Preview */}
              <div
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                onFocusCapture={() => setIsPaused(true)}
                onBlurCapture={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setIsPaused(false);
                  }
                }}
                className="lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2"
              >
                <div className="rounded-[22px] bg-[#0D261C]/82 backdrop-blur-md border border-[#EFE6D5]/20 shadow-[0_22px_50px_rgba(4,16,11,0.44)] overflow-hidden">
                  {/* Top Bar: Interactive Blend Tabs */}
                  <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-[#EFE6D5]/10 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
                      <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#C8D3CD]">
                        {t("livePreview")}
                      </span>
                    </div>

                    <div
                      role="tablist"
                      aria-label={t("livePreview")}
                      className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full"
                    >
                      {SPOTLIGHT_BLENDS.map((blend, idx) => {
                        const isSelected = idx === blendIndex;
                        return (
                          <button
                            key={blend.presetId}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setBlendIndex(idx)}
                            className={`min-h-[34px] px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                              isSelected
                                ? "bg-[#D4A017] text-[#0D261C] border-[#D4A017]"
                                : "bg-[#0D261C]/70 text-[#C8D3CD] border-[#EFE6D5]/14 hover:border-[#D4A017]/55 hover:text-[#F7F1E5]"
                            }`}
                          >
                            {t(`blends.${blend.presetId}.tab`)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Clickable Live Route Preview Stage */}
                  <Link
                    href={blendHref}
                    aria-label={t("previewAria", { title: activeBlendTitle })}
                    className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D4A017]"
                  >
                    {/* Staggered Vibe Blend Formula Chips */}
                    <div
                      key={`chips-${activeBlend.presetId}`}
                      className="px-4 sm:px-5 pt-4 flex flex-wrap items-center gap-2"
                    >
                      {activeBlend.chips.map((chip, idx) => (
                        <React.Fragment key={chip.vibeKey}>
                          <span
                            style={{ animationDelay: `${idx * 110}ms` }}
                            className="spotlight-chip-in inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0D261C] border border-[#D4A017]/40 text-xs font-semibold text-[#F7F1E5]"
                          >
                            <span className="text-[10px] font-bold text-[#E09F3E] tabular-nums">
                              {chip.num}
                            </span>
                            <span>{tVibes(`items.${chip.vibeKey}.shortLabel`)}</span>
                          </span>
                          {idx < activeBlend.chips.length - 1 && (
                            <span
                              style={{ animationDelay: `${idx * 110 + 55}ms` }}
                              className="spotlight-chip-in text-xs font-bold text-[#E09F3E]/80"
                              aria-hidden="true"
                            >
                              +
                            </span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>

                    {/* Middle Stage: Sri Lanka Map + Ordered Itinerary Breakdown */}
                    <div className="px-4 sm:px-5 py-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      {/* Artisanal Gold Sri Lanka Map with Animated Route Overlay */}
                      <div className="sm:col-span-6 relative h-[272px] sm:h-[304px] rounded-2xl bg-[#BE9144] border border-[#D4A017]/60 shadow-[inset_0_0_28px_rgba(13,38,28,0.18)] flex items-center justify-center overflow-hidden">
                        <div className="relative h-full aspect-square max-w-full">
                          <Image
                            src="/imgs/Gemini_Generated_Image_8f3fa251d7c9a351.jpeg"
                            alt="Artisanal gold and obsidian contoured map of Sri Lanka"
                            fill
                            sizes="(max-width: 640px) 280px, 320px"
                            className="object-contain"
                          />

                          <svg
                            key={`map-${activeBlend.presetId}`}
                            viewBox="0 0 1000 1000"
                            className="absolute inset-0 w-full h-full pointer-events-none"
                            fill="none"
                            aria-hidden="true"
                          >
                            {/* Deep Evergreen Primary Route Stroke */}
                            {routePathD && (
                              <path
                                d={routePathD}
                                pathLength={1}
                                stroke="#0D261C"
                                strokeWidth="18"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeOpacity="0.92"
                                className="spotlight-route-draw"
                              />
                            )}

                            {/* Crisp Warm Ivory Inner Route Highlight */}
                            {routePathD && (
                              <path
                                d={routePathD}
                                pathLength={1}
                                stroke="#F7F1E5"
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="spotlight-route-draw"
                              />
                            )}

                            {/* Animated Destination Pins & Evergreen Pill Labels */}
                            {resolvedStops.map((stop, idx) => {
                              const isEndpoint = idx === 0 || idx === resolvedStops.length - 1;
                              const coord = ILLUSTRATED_MAP_COORDS[stop.id] ?? {
                                x: stop.mapX * 3.8,
                                y: stop.mapY * 2.8,
                                labelX: stop.mapX * 3.8 + 26,
                                labelY: stop.mapY * 2.8 - 27,
                                labelW: 204,
                              };
                              return (
                                <g
                                  key={stop.id}
                                  style={{ animationDelay: `${160 + idx * 140}ms` }}
                                  className="spotlight-pin-drop"
                                >
                                  {isEndpoint && (
                                    <circle
                                      cx={coord.x}
                                      cy={coord.y}
                                      r={32}
                                      fill="#0D261C"
                                      fillOpacity="0.22"
                                    />
                                  )}
                                  <circle
                                    cx={coord.x}
                                    cy={coord.y}
                                    r={isEndpoint ? 19 : 15}
                                    fill={isEndpoint ? "#E09F3E" : "#F7F1E5"}
                                    stroke="#0D261C"
                                    strokeWidth="7.5"
                                  />
                                  <rect
                                    x={coord.labelX}
                                    y={coord.labelY}
                                    width={coord.labelW}
                                    height={54}
                                    rx={27}
                                    fill="#0D261C"
                                    fillOpacity="0.94"
                                    stroke={isEndpoint ? "#E09F3E" : "#EFE6D5"}
                                    strokeWidth="3.5"
                                    strokeOpacity={isEndpoint ? "0.9" : "0.55"}
                                  />
                                  <text
                                    x={coord.labelX + coord.labelW / 2}
                                    y={coord.labelY + 36}
                                    textAnchor="middle"
                                    fill={isEndpoint ? "#E09F3E" : "#F7F1E5"}
                                    fontSize="28"
                                    fontWeight="700"
                                    className="font-sans"
                                  >
                                    {stop.name}
                                  </text>
                                </g>
                              );
                            })}
                          </svg>
                        </div>
                      </div>

                      {/* Right Column inside Preview: Stop Sequence & Specs */}
                      <div
                        key={`details-${activeBlend.presetId}`}
                        className="sm:col-span-6 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E09F3E]">
                            {t("routeStopsLabel")}
                          </span>
                          <h3 className="mt-1 font-display text-lg sm:text-xl font-extrabold text-[#F7F1E5] leading-snug">
                            {activeBlendTitle}
                          </h3>

                          {/* Ordered Stop List */}
                          <ol className="mt-3.5 flex flex-col gap-2">
                            {resolvedStops.map((stop, idx) => {
                              const isEndpoint = idx === 0 || idx === resolvedStops.length - 1;
                              return (
                                <li
                                  key={stop.id}
                                  style={{ animationDelay: `${180 + idx * 95}ms` }}
                                  className="spotlight-chip-in flex items-center justify-between gap-2 rounded-xl bg-[#0D261C]/75 border border-[#EFE6D5]/10 px-3 py-2"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span
                                      className={`w-5 h-5 rounded-full text-[10px] font-bold tabular-nums flex items-center justify-center shrink-0 ${
                                        isEndpoint
                                          ? "bg-[#D4A017] text-[#0D261C]"
                                          : "bg-[#15382A] text-[#E09F3E] border border-[#EFE6D5]/15"
                                      }`}
                                    >
                                      0{idx + 1}
                                    </span>
                                    <span className="text-xs sm:text-[13px] font-semibold text-[#F7F1E5] truncate">
                                      {stop.name}
                                    </span>
                                  </div>
                                  <span className="text-[11px] text-[#C8D3CD] truncate max-w-[48%] text-right">
                                    {stop.landmark}
                                  </span>
                                </li>
                              );
                            })}
                          </ol>
                        </div>

                        {/* Trip Meta Strip */}
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#C8D3CD]">
                          <span className="px-2.5 py-1 rounded-full bg-[#0D261C] border border-[#EFE6D5]/12 tabular-nums">
                            {activeBlendDuration}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-[#0D261C] border border-[#EFE6D5]/12">
                            {t("vehicleKdh")}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-[#0D261C] border border-[#EFE6D5]/12 tabular-nums">
                            ~{activeBlend.distanceKm} km
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Live Price & Direct Customize Strip */}
                    <div className="px-4 sm:px-5 py-3.5 bg-[#0A1E16] border-t border-[#EFE6D5]/12 flex flex-wrap items-center justify-between gap-3 group-hover:bg-[#0D261C] transition-colors">
                      <div>
                        <span className="block text-[11px] font-medium text-[#C8D3CD]">
                          {t("estLabel")}
                        </span>
                        <span className="font-display text-xl sm:text-2xl font-extrabold text-[#E09F3E] tabular-nums">
                          {formatPrice(animatedPriceLkr)}
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#15382A] group-hover:bg-[#D4A017] border border-[#D4A017]/50 text-xs font-bold text-[#F7F1E5] group-hover:text-[#0D261C] transition-colors whitespace-nowrap">
                        <span>{t("customizeBlend")}</span>
                        <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Block 3: Left Primary/Secondary CTAs + Grounded Trust Points */}
              <div className="lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-start flex flex-col gap-5">
                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center lg:items-start xl:items-center gap-3">
                  <Link
                    href="/build-your-trip"
                    className="group inline-flex items-center justify-between sm:justify-center gap-3 pl-6 pr-2 py-2.5 min-h-[48px] rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-sm font-bold shadow-[0_12px_28px_rgba(0,0,0,0.28)] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F1E5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D261C]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <SlidersIcon className="w-4 h-4 text-[#0D261C]" />
                      <span>{t("primaryCta")}</span>
                    </span>
                    <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center shrink-0">
                      <ArrowRightIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </span>
                  </Link>

                  <Link
                    href={blendHref}
                    className="group inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full text-xs sm:text-sm font-semibold text-[#EFE6D5] hover:text-[#E09F3E] transition-colors whitespace-nowrap"
                  >
                    <span>{t("secondaryCta")}</span>
                    <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>
                </div>

                <div className="pt-4 border-t border-[#EFE6D5]/14 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[#C8D3CD]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckIcon className="w-3.5 h-3.5 text-[#E09F3E] shrink-0" />
                    <span>{t("trustCurrency")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckIcon className="w-3.5 h-3.5 text-[#E09F3E] shrink-0" />
                    <span>{t("trustNoCard")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckIcon className="w-3.5 h-3.5 text-[#E09F3E] shrink-0" />
                    <span>{t("trustReply")}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Subtle Bottom Scroll-Expansion Hairline Progress */}
          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] origin-left bg-[#D4A017]/80 transition-opacity duration-300"
            style={{ transform: "scaleX(0)", opacity: 0 }}
          />
        </div>
      </div>
    </section>
  );
}
