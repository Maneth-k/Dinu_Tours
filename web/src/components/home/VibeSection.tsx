"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PACKAGES } from "@/data/packages";
import { ArrowRightIcon } from "@/components/ui/Icons";

type VibeCardId =
  | "beach"
  | "hill"
  | "hiking"
  | "adventure"
  | "wildlife"
  | "family";

interface VibeCardConfig {
  id: VibeCardId;
  num: string;
  img: string;
  alt: string;
  href: string;
  imgClass?: string;
  baseScaleClass?: string;
  hoverScaleClass?: string;
  routeCount: number;
  countMode: "curated" | "custom";
}

function getVibeConfigs(): VibeCardConfig[] {
  const beachCount = PACKAGES.filter((pkg) => pkg.vibe === "beach").length;
  const hillCount = PACKAGES.filter((pkg) => pkg.vibe === "hill").length;
  const wildlifeCount = PACKAGES.filter((pkg) => pkg.vibe === "wildlife").length;
  const familyCount = PACKAGES.filter((pkg) => pkg.vibe === "family").length;
  const ellaStopCount = PACKAGES.filter((pkg) => pkg.stops.includes("ella")).length;
  const activeCount = PACKAGES.filter((pkg) => pkg.pace === "active").length;

  return [
    {
      id: "beach",
      num: "01",
      img: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
      alt: "Coconut palms overlooking turquoise ocean surf on Sri Lanka's southern coast",
      href: "/packages?vibe=beach",
      imgClass: "object-center",
      routeCount: beachCount,
      countMode: "curated",
    },
    {
      id: "hill",
      num: "02",
      img: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
      alt: "Blue highland train gliding over the Nine Arch Bridge in lush Sri Lankan hills",
      href: "/packages?vibe=hill",
      imgClass: "object-center",
      routeCount: hillCount,
      countMode: "curated",
    },
    {
      id: "hiking",
      num: "03",
      img: "/imgs/hiking.jpg",
      alt: "Hiker overlooking a towering misty waterfall framed by dark cliffs and forest canopy",
      href: "/adventure?category=hiking",
      imgClass: "object-[32%_45%]",
      routeCount: ellaStopCount,
      countMode: "curated",
    },
    {
      id: "adventure",
      num: "04",
      img: "/imgs/white-water-rafting-in-kitulgala.jpg",
      alt: "Group of rafters paddling through white-water rapids surrounded by river boulders",
      href: "/adventure",
      imgClass: "object-center",
      baseScaleClass: "scale-[1.16]",
      hoverScaleClass: "group-hover:scale-[1.22]",
      routeCount: activeCount,
      countMode: "custom",
    },
    {
      id: "wildlife",
      num: "05",
      img: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
      alt: "Wild Asian elephants wading together in a sunlit Sri Lankan river",
      href: "/packages?vibe=wildlife",
      imgClass: "object-center",
      routeCount: wildlifeCount,
      countMode: "curated",
    },
    {
      id: "family",
      num: "06",
      img: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
      alt: "Ancient whitewashed stupa rising above palms in warm sunrise light in Sri Lanka",
      href: "/packages?vibe=family",
      imgClass: "object-center",
      routeCount: familyCount,
      countMode: "curated",
    },
  ];
}

function mod(value: number, modulus: number): number {
  if (modulus <= 0) return 0;
  return ((value % modulus) + modulus) % modulus;
}

function shortestModularDelta(from: number, to: number, period: number): number {
  let delta = mod(to - from, period);
  if (delta > period / 2) {
    delta -= period;
  }
  return delta;
}

function getLeadInset(viewportWidth: number): number {
  if (viewportWidth >= 1280) {
    return Math.round((viewportWidth - 1280) / 2) + 24;
  }
  return viewportWidth >= 768 ? 24 : 16;
}

function ChevronLeftIcon({ className = "w-4 h-4" }: { className?: string }) {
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
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function ChevronRightIcon({ className = "w-4 h-4" }: { className?: string }) {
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
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function PauseIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

function PlayIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

const LOOP_COPIES = [0, 1, 2] as const;

export function VibeSection() {
  const t = useTranslations("vibes");
  const vibes = useMemo(() => getVibeConfigs(), []);

  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLDivElement | null>(null);
  const pillRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  // Animation state kept in refs for zero-re-render 60/120fps motion
  const setWidthRef = useRef(0);
  const leadInsetRef = useRef(16);
  const offsetRef = useRef(0);
  const hasInitializedOffsetRef = useRef(false);
  const cruiseVelRef = useRef(0);
  const inertiaVelRef = useRef(0);
  const resumeAtRef = useRef(0);

  const inViewRef = useRef(false);
  const autoPlayRef = useRef(true);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const lastActiveIdxRef = useRef(0);

  const glideRef = useRef<{
    active: boolean;
    startOffset: number;
    delta: number;
    startTime: number;
    duration: number;
  }>({
    active: false,
    startOffset: 0,
    delta: 0,
    startTime: 0,
    duration: 620,
  });

  const dragRef = useRef<{
    active: boolean;
    mode: "mouse" | "touch" | null;
    axis: "x" | "y" | null;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    moved: boolean;
    velX: number;
  }>({
    active: false,
    mode: null,
    axis: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    moved: false,
    velX: 0,
  });

  const centerPillInStrip = useCallback((idx: number) => {
    const pill = pillRefs.current[idx];
    if (!pill || !pill.parentElement) return;
    const strip = pill.parentElement;
    if (strip.scrollWidth <= strip.clientWidth) return;
    const targetLeft = pill.offsetLeft - strip.clientWidth / 2 + pill.offsetWidth / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotionRef.current ? "auto" : "smooth",
    });
  }, []);

  const syncActiveFromOffset = useCallback(() => {
    const setWidth = setWidthRef.current;
    if (setWidth <= 0) return;
    const stride = setWidth / vibes.length;
    const leadingPos = mod(offsetRef.current + leadInsetRef.current + stride * 0.35, setWidth);
    const idx = Math.floor(leadingPos / stride) % vibes.length;
    if (idx !== lastActiveIdxRef.current) {
      lastActiveIdxRef.current = idx;
      setActiveIndex(idx);
      centerPillInStrip(idx);
    }
  }, [centerPillInStrip, vibes.length]);

  const applyTransform = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
  }, []);

  // Measure set width & lead inset responsively via ResizeObserver
  useEffect(() => {
    const firstSet = firstSetRef.current;
    const viewport = viewportRef.current;
    if (!firstSet || !viewport) return;

    const measure = () => {
      const nextSetWidth = firstSet.getBoundingClientRect().width;
      const vpWidth = viewport.getBoundingClientRect().width;
      const nextLeadInset = getLeadInset(vpWidth);
      const prevSetWidth = setWidthRef.current;

      leadInsetRef.current = nextLeadInset;

      if (nextSetWidth > 0) {
        if (!hasInitializedOffsetRef.current) {
          // Align Card 01 cleanly with the page header left inset while Card 06 peeks softly on the left
          offsetRef.current = mod(-nextLeadInset, nextSetWidth);
          hasInitializedOffsetRef.current = true;
        } else if (prevSetWidth > 0 && Math.abs(prevSetWidth - nextSetWidth) > 1) {
          const ratio = offsetRef.current / prevSetWidth;
          offsetRef.current = mod(ratio * nextSetWidth, nextSetWidth);
        }
        setWidthRef.current = nextSetWidth;
        applyTransform();
        syncActiveFromOffset();
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(firstSet);
    ro.observe(viewport);
    return () => ro.disconnect();
  }, [applyTransform, syncActiveFromOffset]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedMotionRef.current = mq.matches;
      if (mq.matches) {
        cruiseVelRef.current = 0;
        inertiaVelRef.current = 0;
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Track viewport visibility so off-screen animation uses zero CPU
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        inViewRef.current = visible;
        if (visible) {
          setInView(true);
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Main endless 60/120fps rAF loop
  useEffect(() => {
    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - lastNow) / 1000, 0), 0.05);
      lastNow = now;

      const setWidth = setWidthRef.current;
      if (setWidth > 0) {
        const drag = dragRef.current;
        const glide = glideRef.current;

        if (drag.active && drag.axis === "x") {
          // Offset is directly driven by pointer/touch move handlers
          applyTransform();
          syncActiveFromOffset();
        } else if (glide.active) {
          const elapsed = now - glide.startTime;
          const progress = Math.min(1, elapsed / glide.duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          offsetRef.current = mod(glide.startOffset + glide.delta * eased, setWidth);
          applyTransform();
          syncActiveFromOffset();

          if (progress >= 1) {
            glide.active = false;
            cruiseVelRef.current = 0;
            resumeAtRef.current = now + 1500;
          }
        } else {
          // Post-drag momentum coast
          if (Math.abs(inertiaVelRef.current) > 2) {
            offsetRef.current = mod(offsetRef.current + inertiaVelRef.current * dt, setWidth);
            inertiaVelRef.current *= Math.exp(-5.2 * dt);
            if (Math.abs(inertiaVelRef.current) <= 2) {
              inertiaVelRef.current = 0;
              resumeAtRef.current = Math.max(resumeAtRef.current, now + 900);
            }
          }

          // Smooth endless auto-scroll with graceful deceleration on hover/pause
          const isMobile = window.innerWidth < 768;
          const baseSpeed = isMobile ? 38 : 48;
          const shouldCruise =
            autoPlayRef.current &&
            inViewRef.current &&
            !hoveredRef.current &&
            !focusedRef.current &&
            !reducedMotionRef.current &&
            Math.abs(inertiaVelRef.current) < 4 &&
            now >= resumeAtRef.current;

          const targetCruise = shouldCruise ? baseSpeed : 0;
          cruiseVelRef.current += (targetCruise - cruiseVelRef.current) * (1 - Math.exp(-7 * dt));
          if (targetCruise === 0 && Math.abs(cruiseVelRef.current) < 0.08) {
            cruiseVelRef.current = 0;
          }

          if (cruiseVelRef.current !== 0 || Math.abs(inertiaVelRef.current) > 0) {
            offsetRef.current = mod(offsetRef.current + cruiseVelRef.current * dt, setWidth);
            applyTransform();
            syncActiveFromOffset();
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        lastNow = performance.now();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [applyTransform, syncActiveFromOffset]);

  // Smoothly glide to any card index or relative step across the endless seam
  const glideToDelta = useCallback(
    (deltaPx: number) => {
      const setWidth = setWidthRef.current;
      if (setWidth <= 0) return;
      inertiaVelRef.current = 0;
      cruiseVelRef.current = 0;

      if (reducedMotionRef.current) {
        offsetRef.current = mod(offsetRef.current + deltaPx, setWidth);
        applyTransform();
        syncActiveFromOffset();
        return;
      }

      glideRef.current = {
        active: true,
        startOffset: offsetRef.current,
        delta: deltaPx,
        startTime: performance.now(),
        duration: 620,
      };
    },
    [applyTransform, syncActiveFromOffset],
  );

  const stepByCard = useCallback(
    (direction: 1 | -1) => {
      const setWidth = setWidthRef.current;
      if (setWidth <= 0) return;
      const stride = setWidth / vibes.length;
      const nextIdx = mod(lastActiveIdxRef.current + direction, vibes.length);
      lastActiveIdxRef.current = nextIdx;
      setActiveIndex(nextIdx);
      centerPillInStrip(nextIdx);
      glideToDelta(direction * stride);
    },
    [centerPillInStrip, glideToDelta, vibes.length],
  );

  const jumpToVibe = useCallback(
    (targetIdx: number) => {
      const setWidth = setWidthRef.current;
      if (setWidth <= 0) return;
      const normalized = mod(targetIdx, vibes.length);
      const stride = setWidth / vibes.length;
      const targetOffset = mod(normalized * stride - leadInsetRef.current, setWidth);
      const delta = shortestModularDelta(offsetRef.current, targetOffset, setWidth);
      lastActiveIdxRef.current = normalized;
      setActiveIndex(normalized);
      centerPillInStrip(normalized);
      glideToDelta(delta);
    },
    [centerPillInStrip, glideToDelta, vibes.length],
  );

  // Native non-passive touch & horizontal trackpad wheel listeners
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      glideRef.current.active = false;
      inertiaVelRef.current = 0;
      cruiseVelRef.current = 0;
      dragRef.current = {
        active: true,
        mode: "touch",
        axis: null,
        startX: touch.clientX,
        startY: touch.clientY,
        lastX: touch.clientX,
        lastTime: performance.now(),
        moved: false,
        velX: 0,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      const drag = dragRef.current;
      if (!drag.active || drag.mode !== "touch" || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dxTotal = touch.clientX - drag.startX;
      const dyTotal = touch.clientY - drag.startY;

      if (drag.axis === null) {
        if (Math.hypot(dxTotal, dyTotal) < 6) return;
        drag.axis = Math.abs(dxTotal) >= Math.abs(dyTotal) ? "x" : "y";
      }

      if (drag.axis === "y") {
        // Yield completely to native vertical page scroll
        return;
      }

      e.preventDefault();
      const now = performance.now();
      const dx = touch.clientX - drag.lastX;
      const dtMs = Math.max(now - drag.lastTime, 4);

      drag.moved = true;
      drag.lastX = touch.clientX;
      drag.lastTime = now;
      // Moving finger left (dx < 0) increases offset (scrolls forward)
      drag.velX = (-dx / dtMs) * 1000;

      const setWidth = setWidthRef.current;
      if (setWidth > 0) {
        offsetRef.current = mod(offsetRef.current - dx, setWidth);
      }
    };

    const onTouchEnd = () => {
      const drag = dragRef.current;
      if (!drag.active || drag.mode !== "touch") return;
      const wasHorizontal = drag.axis === "x" && drag.moved;
      const releaseVel = Math.max(-1800, Math.min(1800, drag.velX));
      drag.active = false;
      drag.mode = null;
      drag.axis = null;

      if (wasHorizontal) {
        inertiaVelRef.current = releaseVel;
        resumeAtRef.current = performance.now() + 1400;
        window.setTimeout(() => {
          dragRef.current.moved = false;
        }, 80);
      }
    };

    const onWheel = (e: WheelEvent) => {
      // Only intercept clearly horizontal trackpad swipes; never block vertical scrolling
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 1) return;
      const setWidth = setWidthRef.current;
      if (setWidth <= 0) return;

      e.preventDefault();
      glideRef.current.active = false;
      inertiaVelRef.current = 0;
      cruiseVelRef.current = 0;
      offsetRef.current = mod(offsetRef.current + e.deltaX, setWidth);
      resumeAtRef.current = performance.now() + 1100;
      applyTransform();
      syncActiveFromOffset();
    };

    viewport.addEventListener("touchstart", onTouchStart, { passive: true });
    viewport.addEventListener("touchmove", onTouchMove, { passive: false });
    viewport.addEventListener("touchend", onTouchEnd, { passive: true });
    viewport.addEventListener("touchcancel", onTouchEnd, { passive: true });
    viewport.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      viewport.removeEventListener("touchstart", onTouchStart);
      viewport.removeEventListener("touchmove", onTouchMove);
      viewport.removeEventListener("touchend", onTouchEnd);
      viewport.removeEventListener("touchcancel", onTouchEnd);
      viewport.removeEventListener("wheel", onWheel);
    };
  }, [applyTransform, syncActiveFromOffset]);

  // Desktop mouse drag-to-scroll handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    glideRef.current.active = false;
    inertiaVelRef.current = 0;
    cruiseVelRef.current = 0;
    dragRef.current = {
      active: true,
      mode: "mouse",
      axis: "x",
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      moved: false,
      velX: 0,
    };
    setIsDraggingUI(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.mode !== "mouse") return;
    const dx = e.clientX - drag.lastX;
    if (Math.abs(e.clientX - drag.startX) > 6) {
      drag.moved = true;
    }
    const now = performance.now();
    const dtMs = Math.max(now - drag.lastTime, 4);
    drag.lastX = e.clientX;
    drag.lastTime = now;
    drag.velX = (-dx / dtMs) * 1000;

    const setWidth = setWidthRef.current;
    if (setWidth > 0 && drag.moved) {
      offsetRef.current = mod(offsetRef.current - dx, setWidth);
    }
  };

  const endMouseDrag = () => {
    const drag = dragRef.current;
    if (!drag.active || drag.mode !== "mouse") return;
    const wasMoved = drag.moved;
    const releaseVel = Math.max(-1600, Math.min(1600, drag.velX));
    drag.active = false;
    drag.mode = null;
    drag.axis = null;
    setIsDraggingUI(false);

    if (wasMoved) {
      inertiaVelRef.current = releaseVel;
      resumeAtRef.current = performance.now() + 1300;
      window.setTimeout(() => {
        dragRef.current.moved = false;
      }, 80);
    }
  };

  const toggleAutoPlay = () => {
    setIsAutoPlaying((prev) => {
      const next = !prev;
      autoPlayRef.current = next;
      if (next) {
        resumeAtRef.current = 0;
      }
      return next;
    });
  };

  const formattedCurrent = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(vibes.length).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      aria-labelledby="vibe-section-heading"
      onFocusCapture={() => {
        focusedRef.current = true;
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          focusedRef.current = false;
        }
      }}
      className="w-full pt-12 pb-14 md:pt-16 md:pb-20 overflow-x-clip"
    >
      {/* Editorial Section Header (aligned to page container) */}
      <div className="w-full max-w-[1280px] mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-6 md:mb-7">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A0762A]">
                {t("eyebrow")}
              </span>
            </div>
            <h2
              id="vibe-section-heading"
              className="font-display text-3xl sm:text-4xl md:text-[42px] font-extrabold tracking-tight text-[#0D261C] leading-[1.08]"
            >
              {t("heading")}
            </h2>
            <p className="text-sm sm:text-base text-[#465C50] mt-2.5 leading-relaxed text-pretty">
              {t("subtitle")}
            </p>
          </div>

          {/* Desktop Controls + Explore All Link */}
          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-end shrink-0">
            <div className="hidden sm:inline-flex items-center gap-1.5 mr-1">
              <button
                type="button"
                onClick={toggleAutoPlay}
                aria-pressed={!isAutoPlaying}
                aria-label={isAutoPlaying ? t("autoplayPause") : t("autoplayPlay")}
                title={isAutoPlaying ? t("autoplayPause") : t("autoplayPlay")}
                className="w-10 h-10 rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] text-[#0D261C] flex items-center justify-center transition-colors cursor-pointer"
              >
                {isAutoPlaying ? (
                  <PauseIcon className="w-3.5 h-3.5" />
                ) : (
                  <PlayIcon className="w-3.5 h-3.5 translate-x-[1px]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => stepByCard(-1)}
                aria-label={t("prevPhoto")}
                className="w-10 h-10 rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] hover:bg-[#0D261C] hover:text-[#F7F1E5] text-[#0D261C] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => stepByCard(1)}
                aria-label={t("nextPhoto")}
                className="w-10 h-10 rounded-full bg-[#0D261C] hover:bg-[#15382A] border border-[#0D261C] text-[#E09F3E] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>

            <Link
              href="/packages"
              className="group inline-flex items-center gap-2.5 rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] hover:bg-[#0D261C] hover:text-[#F7F1E5] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0D261C] transition-colors whitespace-nowrap shadow-xs"
            >
              <span>{t("exploreAll")}</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Quick-Jump Horizontal Pill Row */}
        <div
          role="tablist"
          aria-label={t("heading")}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 pb-2 mb-3"
        >
          {vibes.map((vibe, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={vibe.id}
                ref={(el) => {
                  pillRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => jumpToVibe(idx)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold border transition-[background-color,color,border-color,box-shadow] duration-300 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? "bg-[#0D261C] text-[#F7F1E5] border-[#D4A017]/80 shadow-md"
                    : "bg-[#FFFDFC] text-[#15382A] border-[#D4C4A8]/80 hover:border-[#0D261C]/45 hover:bg-[#F7F1E5]"
                }`}
              >
                <span
                  className={`text-[10px] font-bold tabular-nums ${
                    isSelected ? "text-[#E09F3E]" : "text-[#A0762A]"
                  }`}
                >
                  {vibe.num}
                </span>
                <span>{t(`items.${vibe.id}.shortLabel`)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Bleed Endless Auto-Scrolling Horizontal Reel */}
      <div
        ref={viewportRef}
        onMouseEnter={() => {
          hoveredRef.current = true;
        }}
        onMouseLeave={() => {
          hoveredRef.current = false;
          endMouseDrag();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endMouseDrag}
        onPointerCancel={endMouseDrag}
        className={`relative w-full overflow-hidden select-none ${
          isDraggingUI ? "cursor-grabbing" : "cursor-grab"
        } ${inView ? "vibe-card-enter" : "opacity-0"}`}
        style={{ touchAction: "pan-y" }}
      >
        <div
          ref={trackRef}
          className="flex w-max items-stretch py-3 will-change-transform"
        >
          {LOOP_COPIES.map((copyIdx) => (
            <div
              key={copyIdx}
              ref={copyIdx === 0 ? firstSetRef : undefined}
              aria-hidden={copyIdx > 0 ? true : undefined}
              className="flex shrink-0 items-stretch gap-4 md:gap-5 pr-4 md:pr-5"
            >
              {vibes.map((vibe, idx) => {
                const isActive = idx === activeIndex;
                const title = t(`items.${vibe.id}.title`);
                const mood = t(`items.${vibe.id}.moodBadge`);
                const pace = t(`items.${vibe.id}.pace`);
                const story = t(`items.${vibe.id}.story`);
                const highlights = t(`items.${vibe.id}.highlights`);
                const routeText =
                  vibe.countMode === "curated"
                    ? t("journeysReady", { count: vibe.routeCount })
                    : t("customReady");

                return (
                  <div
                    key={`${copyIdx}-${vibe.id}`}
                    className="shrink-0 w-[78vw] max-w-[320px] sm:w-[324px] lg:w-[352px] xl:w-[372px]"
                  >
                    <Link
                      href={vibe.href}
                      draggable={false}
                      tabIndex={copyIdx > 0 ? -1 : undefined}
                      onClick={(e) => {
                        if (dragRef.current.moved) {
                          e.preventDefault();
                        }
                      }}
                      className={`group relative flex flex-col justify-between overflow-hidden rounded-[26px] bg-[#0D261C] aspect-[4/5] w-full p-5 sm:p-6 border transition-[border-color,box-shadow,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A017] focus-visible:ring-offset-2 ${
                        isActive
                          ? "border-[#D4A017]/70 shadow-[0_22px_50px_rgba(13,38,28,0.22)] hover:-translate-y-1.5"
                          : "border-[#0D261C]/12 shadow-[0_12px_30px_rgba(13,38,28,0.12)] hover:border-[#D4A017]/60 hover:-translate-y-1.5 hover:shadow-[0_22px_50px_rgba(13,38,28,0.22)]"
                      }`}
                    >
                      {/* Full-Bleed Photography Backdrop */}
                      <div className="absolute inset-0 z-0 overflow-hidden bg-[#0D261C]">
                        <Image
                          src={vibe.img}
                          alt={copyIdx === 0 ? vibe.alt : ""}
                          fill
                          priority={copyIdx === 0 && idx < 2}
                          sizes="(max-width: 640px) 80vw, (max-width: 1024px) 340px, 380px"
                          className={`object-cover ${vibe.imgClass ?? "object-center"} ${
                            vibe.baseScaleClass ?? "scale-100"
                          } ${
                            vibe.hoverScaleClass ?? "group-hover:scale-105"
                          } transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]`}
                        />

                        {/* Deep Evergreen Editorial Scrim */}
                        <div
                          aria-hidden="true"
                          className="absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(180deg, rgba(13, 38, 28, 0.46) 0%, rgba(13, 38, 28, 0.12) 34%, rgba(13, 38, 28, 0.62) 64%, rgba(13, 38, 28, 0.96) 100%)",
                          }}
                        />
                      </div>

                      {/* Top Row: Index + Mood Badge */}
                      <div className="relative z-10 flex items-center justify-between gap-2.5">
                        <span className="inline-flex items-center justify-center font-display text-[11px] font-bold tracking-widest text-[#F7F1E5] tabular-nums px-2.5 py-1 rounded-full bg-[#0D261C]/70 backdrop-blur-md border border-[#EFE6D5]/20">
                          {vibe.num}
                        </span>

                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0D261C]/70 backdrop-blur-md border border-[#EFE6D5]/20 text-[11px] font-medium text-[#F7F1E5] max-w-[72%]">
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-[#E09F3E] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{mood}</span>
                        </span>
                      </div>

                      {/* Bottom Editorial Content */}
                      <div className="relative z-10 flex flex-col gap-3">
                        <div>
                          <span className="block text-[11px] font-semibold tracking-[0.12em] text-[#E09F3E] mb-1">
                            {pace}
                          </span>
                          <h3 className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#F7F1E5] leading-[1.1]">
                            {title}
                          </h3>
                          <p className="mt-2 text-xs sm:text-[13px] text-[#EFE6D5]/90 leading-relaxed line-clamp-2 text-pretty">
                            {story}
                          </p>
                          <p className="mt-2 text-[11px] font-medium text-[#C8D3CD] truncate">
                            {highlights}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#EFE6D5]/18 flex items-center justify-between gap-3">
                          <span className="text-[11px] font-medium text-[#C8D3CD] truncate">
                            {routeText}
                          </span>
                          <span className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-full bg-[#D4A017] group-hover:bg-[#E09F3E] text-[#0D261C] text-xs font-bold transition-colors shrink-0 shadow-md">
                            <span>{t("exploreVibe")}</span>
                            <span className="w-6 h-6 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
                              <ArrowRightIcon className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5" />
                            </span>
                          </span>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Soft Edge Fade Masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-5 sm:w-14 lg:w-24 bg-gradient-to-r from-[#FDFEFD] via-[#FDFEFD]/65 to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-5 sm:w-14 lg:w-24 bg-gradient-to-l from-[#FDFEFD] via-[#FDFEFD]/65 to-transparent z-10"
        />
      </div>

      {/* Bottom Controls (aligned to page container) */}
      <div className="w-full max-w-[1280px] mx-auto px-4 md:px-6">
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="flex items-center gap-1.5" role="group" aria-label={t("swipeHint")}>
              {vibes.map((vibe, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={vibe.id}
                    type="button"
                    onClick={() => jumpToVibe(idx)}
                    aria-label={`${vibe.num} ${t(`items.${vibe.id}.title`)}`}
                    aria-current={isSelected ? "true" : undefined}
                    className={`h-2 rounded-full transition-[width,background-color] duration-300 cursor-pointer ${
                      isSelected
                        ? "w-9 bg-[#0D261C]"
                        : "w-2 bg-[#D4C4A8]/80 hover:bg-[#A0762A]"
                    }`}
                  />
                );
              })}
            </div>

            <span className="hidden sm:inline-block text-xs font-medium text-[#465C50] ml-2">
              {t("swipeHint")}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-semibold text-[#0D261C] tabular-nums mr-1">
              {t("cardCounter", { current: formattedCurrent, total: formattedTotal })}
            </span>

            {/* Mobile Thumb Controls */}
            <div className="inline-flex sm:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={toggleAutoPlay}
                aria-pressed={!isAutoPlaying}
                aria-label={isAutoPlaying ? t("autoplayPause") : t("autoplayPlay")}
                className="w-9 h-9 rounded-full border border-[#D4C4A8] bg-[#FFFDFC] text-[#0D261C] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                {isAutoPlaying ? (
                  <PauseIcon className="w-3 h-3" />
                ) : (
                  <PlayIcon className="w-3 h-3 translate-x-[1px]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => stepByCard(-1)}
                aria-label={t("prevPhoto")}
                className="w-9 h-9 rounded-full border border-[#D4C4A8] bg-[#FFFDFC] text-[#0D261C] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => stepByCard(1)}
                aria-label={t("nextPhoto")}
                className="w-9 h-9 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
