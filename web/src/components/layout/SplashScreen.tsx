"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { archivoBlack } from "@/app/fonts";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAppState } from "@/context/AppStateContext";

interface DestinationSlide {
  code: string;
  name: string;
  img: string;
}

export const HERO_FIRST_IMAGE = "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg";

const DESTINATIONS: DestinationSlide[] = [
  {
    code: "01/05",
    name: "Anuradhapura · Ruwanwelisaya Stupa",
    img: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
  },
  {
    code: "02/05",
    name: "Pinnawala · River Elephants",
    img: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
  },
  {
    code: "03/05",
    name: "Ella · Nine Arch Bridge",
    img: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
  },
  {
    code: "04/05",
    name: "Coconut Tree Hill · Palm Cape",
    img: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
  },
  {
    code: "05/05",
    name: "Mirissa Coast · Golden Bay Aerial",
    img: HERO_FIRST_IMAGE,
  },
];

const SPLASH_DURATION_MS = 6500;
const HERO_REVEAL_DELAY_MS = 1850;
const OUTRO_DURATION_MS = 2350;

const TITLE_TEXT_STYLE: React.CSSProperties = {
  fontFamily: archivoBlack.style.fontFamily,
  fontWeight: 400,
  fontSize: "clamp(3.75rem, min(16.5vw, 25vh), 16.5rem)",
  letterSpacing: "-0.02em",
};

export function SplashScreen() {
  const { markSplashDone } = useAppState();
  const [visible, setVisible] = useState(true);
  const [entered, setEntered] = useState(false);
  const [zoomingOut, setZoomingOut] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dismissedRef = useRef(false);
  const userMutedRef = useRef(false);

  const unmuteVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video || dismissedRef.current) return;
    userMutedRef.current = false;
    video.muted = false;
    video
      .play()
      .then(() => {
        setIsMuted(false);
      })
      .catch(() => {
        video.muted = true;
        setIsMuted(true);
      });
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    userMutedRef.current = nextMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (video.paused) {
      video.play().catch(() => {});
    }
  }, []);

  const triggerOutro = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setActiveIndex(DESTINATIONS.length - 1);
    setProgress(100);
    setZoomingOut(true);
    window.setTimeout(() => {
      markSplashDone();
    }, HERO_REVEAL_DELAY_MS);
    window.setTimeout(() => {
      setVisible(false);
    }, OUTRO_DURATION_MS);
  }, [markSplashDone]);

  useEffect(() => {
    if (!visible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const enterRaf = window.requestAnimationFrame(() => {
      setEntered(true);
    });

    const video = videoRef.current;
    if (video) {
      video.muted = false;
      video
        .play()
        .then(() => {
          setIsMuted(false);
        })
        .catch(() => {
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => {});
        });
    }

    DESTINATIONS.forEach((dest) => {
      const preload = new window.Image();
      preload.src = dest.img;
    });

    const slideInterval = window.setInterval(() => {
      setActiveIndex((prev) => (prev < DESTINATIONS.length - 1 ? prev + 1 : prev));
    }, 1250);

    const startTime = performance.now();
    let progressRaf = 0;

    const tick = (now: number) => {
      if (dismissedRef.current) return;
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / SPLASH_DURATION_MS) * 100);
      setProgress(pct);
      if (elapsed >= SPLASH_DURATION_MS) {
        triggerOutro();
      } else {
        progressRaf = window.requestAnimationFrame(tick);
      }
    };

    progressRaf = window.requestAnimationFrame(tick);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(enterRaf);
      window.cancelAnimationFrame(progressRaf);
      window.clearInterval(slideInterval);
    };
  }, [visible, triggerOutro]);

  // Auto-unmute on the very first user gesture anywhere on the splash screen
  useEffect(() => {
    if (!visible || !isMuted || zoomingOut) return;

    const handleFirstActivity = (event: Event) => {
      if (userMutedRef.current || dismissedRef.current) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-splash-control="skip"], [data-splash-control="audio"]')) {
        return;
      }
      unmuteVideo();
    };

    window.addEventListener("pointerdown", handleFirstActivity, { passive: true });
    window.addEventListener("keydown", handleFirstActivity);

    return () => {
      window.removeEventListener("pointerdown", handleFirstActivity);
      window.removeEventListener("keydown", handleFirstActivity);
    };
  }, [visible, isMuted, zoomingOut, unmuteVideo]);

  if (!visible) return null;

  const currentDest = DESTINATIONS[activeIndex];
  const isFinalSlide = activeIndex === DESTINATIONS.length - 1;

  // Shared transform for the hollow SVG portal mask and its subtle cream outline
  const portalTransformStyle: React.CSSProperties = {
    transformBox: "view-box",
    transformOrigin: "50% 42%",
    transform: zoomingOut ? "scale(10.5)" : entered ? "scale(1)" : "scale(0.92)",
    transition: zoomingOut
      ? "transform 2200ms cubic-bezier(0.45, 0.04, 0.28, 1)"
      : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
  };

  return (
    <div
      aria-label="TrueWay Lanka welcome splash screen"
      className={`fixed inset-0 z-[100] overflow-hidden text-[#F2E8D5] select-none ${
        zoomingOut ? "pointer-events-none" : ""
      }`}
    >
      {/* LAYER 1: Ambient Video + Mandala Backdrop
          Fades out smoothly behind Layer 2 once Slide 05 arrives so the hollow letters look straight through to HeroSection */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: zoomingOut || isFinalSlide ? 0 : 1,
          transition: zoomingOut
            ? "opacity 150ms ease-out"
            : isFinalSlide
              ? "opacity 220ms ease-out 340ms"
              : "opacity 300ms ease-out",
        }}
      >
        <video
          ref={videoRef}
          src="/1210.mp4"
          autoPlay
          loop
          muted={isMuted}
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(20, 53, 41, 0.56) 0%, rgba(13, 38, 29, 0.76) 48%, rgba(8, 27, 20, 0.94) 85%)",
          }}
        />

        <div className="absolute inset-0 flex items-center justify-center opacity-[0.14]">
          <svg
            className="trueway-mandala-spin w-[520px] h-[520px] sm:w-[660px] sm:h-[660px] text-[#D9CCB4]"
            viewBox="0 0 400 400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="200" cy="200" r="186" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 6" />
            <circle cx="200" cy="200" r="154" stroke="currentColor" strokeWidth="0.75" />
            <circle cx="200" cy="200" r="118" stroke="currentColor" strokeWidth="0.75" strokeDasharray="2 4" />
            <circle cx="200" cy="200" r="76" stroke="#C9933B" strokeWidth="0.9" strokeOpacity="0.7" />
            <g stroke="currentColor" strokeWidth="0.7">
              <path d="M200 14 C218 76, 218 124, 200 186 C182 124, 182 76, 200 14 Z" />
              <path d="M200 214 C218 276, 218 324, 200 386 C182 324, 182 276, 200 214 Z" />
              <path d="M14 200 C76 182, 124 182, 186 200 C124 218, 76 218, 14 200 Z" />
              <path d="M214 200 C276 182, 324 182, 386 200 C324 218, 276 218, 214 200 Z" />
              <path d="M68 68 C122 100, 156 134, 188 188 C134 156, 100 122, 68 68 Z" />
              <path d="M332 68 C300 122, 266 156, 212 188 C244 134, 278 100, 332 68 Z" />
              <path d="M68 332 C100 278, 134 244, 188 212 C156 266, 122 300, 68 332 Z" />
              <path d="M332 332 C278 300, 244 266, 212 212 C266 244, 300 278, 332 332 Z" />
            </g>
            <g stroke="#C9933B" strokeWidth="0.8" strokeOpacity="0.55">
              <polygon points="200,52 348,200 200,348 52,200" />
              <polygon points="95,95 305,95 305,305 95,305" />
            </g>
          </svg>
        </div>
      </div>

      {/* LAYER 2: Transparent Knockout Portal SVG
          - During zoomingOut: opaque #091A2B surrounds the hollow TRUEWAY / LANKA letters,
            letting the real HeroSection image shine directly through at exact 1:1 viewport alignment,
            then scales forward toward the screen and dissolves cleanly. */}
      <svg
        aria-label="Trueway Lanka"
        className="pointer-events-none absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Hollow cutout mask: white = navy backdrop, black = 100% transparent portal to HeroSection */}
          <mask id="trueway-portal-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            <g style={portalTransformStyle}>
              <text
                x="50%"
                y="46%"
                dy="-0.09em"
                textAnchor="middle"
                fill="black"
                style={TITLE_TEXT_STYLE}
              >
                TRUEWAY
              </text>
              <text
                x="50%"
                y="46%"
                dy="0.81em"
                textAnchor="middle"
                fill="black"
                style={TITLE_TEXT_STYLE}
              >
                LANKA
              </text>
            </g>
          </mask>

          {/* Clip path matching the exact title geometry for slides 01-05 over the splash video */}
          <clipPath id="trueway-title-clip">
            <text
              x="50%"
              y="46%"
              dy="-0.09em"
              textAnchor="middle"
              style={TITLE_TEXT_STYLE}
            >
              TRUEWAY
            </text>
            <text
              x="50%"
              y="46%"
              dy="0.81em"
              textAnchor="middle"
              style={TITLE_TEXT_STYLE}
            >
              LANKA
            </text>
          </clipPath>
        </defs>

        {/* Hollow Navy Portal Layer:
            - Slides 01-04: opacity 0 (splash video plays behind clipped letters)
            - Slide 05: fades to opacity 1 over 340ms, cleanly blanketing outside the letters while leaving the letters 100% transparent to HeroSection
            - zoomingOut: stays opacity 1 while the transparent letters scale toward the screen, then dissolves cleanly to 0 */}
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="#081B14"
          mask="url(#trueway-portal-mask)"
          style={{
            opacity: zoomingOut ? undefined : isFinalSlide ? 1 : 0,
            transition: zoomingOut ? undefined : "opacity 340ms ease-out",
            animation: zoomingOut ? "truewayPortalZoomFade 2250ms ease-out forwards" : "none",
          }}
        />

        {/* Clipped Destination Photo Inside Title (exact 100vw x 100vh cover alignment matching HeroSection)
            Hides seamlessly on Slide 05 once the hollow portal is active so the real Hero image shines directly through the letters. */}
        <g
          clipPath="url(#trueway-title-clip)"
          style={{
            opacity: zoomingOut || isFinalSlide ? 0 : entered ? 1 : 0,
            transition: zoomingOut
              ? "opacity 150ms ease-out"
              : isFinalSlide
                ? "opacity 220ms ease-out 560ms"
                : "opacity 700ms ease-out",
          }}
        >
          <image
            href={currentDest.img}
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid slice"
            style={{
              filter: isFinalSlide ? "none" : "brightness(1.12) contrast(1.06)",
            }}
          />
        </g>

        {/* Crisp Cream Letter Outline Stroke — scales smoothly toward the screen in lockstep with the hollow mask */}
        <g
          style={{
            ...portalTransformStyle,
            opacity: zoomingOut ? 0 : entered ? 1 : 0,
            transition: zoomingOut
              ? "transform 2200ms cubic-bezier(0.45, 0.04, 0.28, 1), opacity 750ms ease-in 1200ms"
              : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 700ms ease-out",
          }}
        >
          <text
            x="50%"
            y="46%"
            dy="-0.09em"
            textAnchor="middle"
            fill="none"
            stroke="rgba(242, 232, 213, 0.54)"
            strokeWidth="1.75"
            style={TITLE_TEXT_STYLE}
          >
            TRUEWAY
          </text>
          <text
            x="50%"
            y="46%"
            dy="0.81em"
            textAnchor="middle"
            fill="none"
            stroke="rgba(242, 232, 213, 0.54)"
            strokeWidth="1.75"
            style={TITLE_TEXT_STYLE}
          >
            LANKA
          </text>
        </g>
      </svg>

      {/* Keyframe for smooth Portal Mask dissolve during zoom-out */}
      <style>{`
        @keyframes truewayPortalZoomFade {
          0% { opacity: 1; }
          60% { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>

      {/* 1. TOP BAR */}
      <header
        className={`relative z-20 w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-10 pt-5 sm:pt-6 pb-3 flex items-center justify-between gap-4 transition-all duration-500 ${
          zoomingOut ? "opacity-0 -translate-y-3" : entered ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
        }`}
      >
        <div className="flex items-center gap-3 shrink-0">
          <BrandLogo
            className="w-10 h-10 border border-[#C9933B]/60 shadow-lg"
            sizes="40px"
            priority
          />
          <div className="leading-tight">
            <div className="font-display font-semibold text-[#F2E8D5] tracking-wide text-sm uppercase whitespace-nowrap">
              TrueWay Lanka
            </div>
            <div className="text-[11px] font-medium tracking-widest text-[#D9CCB4] uppercase whitespace-nowrap">
              Private Island Journeys
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#0D261D]/85 border border-[#F2E8D5]/15 backdrop-blur-md shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#C9933B] animate-pulse" />
          <span className="text-xs font-medium tracking-wider text-[#D9CCB4] uppercase tabular-nums whitespace-nowrap">
            Colombo · 7.87° N, 80.77° E
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            data-splash-control="audio"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute background video" : "Mute background video"}
            title={isMuted ? "Unmute sound" : "Mute sound"}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0D261D]/85 border border-[#F2E8D5]/20 hover:border-[#C9933B] text-[#F2E8D5] text-xs font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="flex items-end gap-[2.5px] h-3.5" aria-hidden="true">
              <span
                className={`w-[2.5px] h-3 bg-[#F2E8D5] rounded-full origin-bottom ${
                  isMuted ? "scale-y-[0.35]" : "trueway-eq-1"
                }`}
              />
              <span
                className={`w-[2.5px] h-3.5 bg-[#C9933B] rounded-full origin-bottom ${
                  isMuted ? "scale-y-[0.35]" : "trueway-eq-2"
                }`}
              />
              <span
                className={`w-[2.5px] h-2.5 bg-[#F2E8D5] rounded-full origin-bottom ${
                  isMuted ? "scale-y-[0.35]" : "trueway-eq-3"
                }`}
              />
              <span
                className={`w-[2.5px] h-3 bg-[#F2E8D5] rounded-full origin-bottom ${
                  isMuted ? "scale-y-[0.35]" : "trueway-eq-4"
                }`}
              />
            </span>
            <span>{isMuted ? "Sound Off" : "Sound On"}</span>
          </button>

          <button
            type="button"
            data-splash-control="skip"
            onClick={triggerOutro}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0D261D]/85 border border-[#F2E8D5]/20 hover:border-[#C9933B] text-[#F2E8D5] text-xs font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Skip</span>
            <svg
              className="w-4 h-4 text-[#C9933B]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="13 17 18 12 13 7" />
              <polyline points="6 17 11 12 6 7" />
            </svg>
          </button>
        </div>
      </header>

      {/* 2A. EYEBROW PILL — Positioned cleanly above the SVG Title */}
      <div
        className={`absolute inset-x-0 z-20 flex justify-center px-4 transition-all duration-500 ${
          zoomingOut ? "opacity-0 -translate-y-4" : entered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
        style={{ bottom: "calc(54% + clamp(4.25rem, min(14.8vw, 22.5vh), 15rem))" }}
      >
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#081B14]/85 border border-[#F2E8D5]/15">
          <span className="text-xs font-medium text-[#C9933B] tracking-wide">ආයුබෝවන්</span>
          <span className="text-[#F2E8D5]/30 text-xs">·</span>
          <span className="text-xs font-medium tracking-widest text-[#D9CCB4] uppercase whitespace-nowrap">
            Welcome to
          </span>
        </div>
      </div>

      {/* 2B. DESTINATION TICKER + SOUND PROMPT — Positioned cleanly below the SVG Title */}
      <div
        className={`absolute inset-x-0 z-20 flex flex-col items-center gap-3 px-4 transition-all duration-500 ${
          zoomingOut ? "opacity-0 translate-y-4" : entered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
        style={{ top: "calc(46% + clamp(4.25rem, min(14.8vw, 22.5vh), 15rem))" }}
      >
        <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#081B14]/85 border border-[#F2E8D5]/15 text-xs font-medium tracking-widest text-[#D9CCB4] uppercase tabular-nums">
          <span className="text-[#C9933B]">{currentDest.code}</span>
          <span className="text-[#F2E8D5]/25">·</span>
          <span>{currentDest.name}</span>
        </div>

        <div className="flex items-center gap-2" role="tablist" aria-label="Destination preview selector">
          {DESTINATIONS.map((dest, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={dest.code}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={dest.name}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  isActive ? "w-7 bg-[#C9933B]" : "w-2 bg-[#F2E8D5]/25 hover:bg-[#F2E8D5]/50"
                }`}
              />
            );
          })}
        </div>

        <div className="mt-1 min-h-[42px] flex items-center justify-center">
          <button
            type="button"
            data-splash-control="audio"
            onClick={unmuteVideo}
            aria-hidden={!isMuted}
            tabIndex={isMuted ? 0 : -1}
            className={`group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#C9933B]/15 hover:bg-[#C9933B] border border-[#C9933B]/70 text-[#F2E8D5] hover:text-[#081B14] backdrop-blur-md shadow-[0_8px_28px_rgba(201,147,59,0.22)] transition-all duration-300 cursor-pointer ${
              isMuted
                ? "opacity-100 scale-100"
                : "opacity-0 scale-95 pointer-events-none"
            }`}
          >
            <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C9933B] group-hover:bg-[#081B14] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C9933B] group-hover:bg-[#081B14]" />
            </span>
            <svg
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
            <span className="text-xs font-semibold tracking-wider uppercase whitespace-nowrap">
              Enable Sound
            </span>
            <span className="hidden sm:inline text-[11px] opacity-75 tracking-wide whitespace-nowrap">
              · Tap anywhere
            </span>
          </button>
        </div>
      </div>

      {/* 3. BOTTOM FLIGHT PROGRESS STRIP */}
      <footer
        className={`absolute bottom-0 inset-x-0 z-20 w-full max-w-[540px] mx-auto px-6 pb-8 transition-all duration-500 ${
          zoomingOut ? "opacity-0 translate-y-4" : entered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        <div className="flex items-center justify-between text-[11px] font-medium tracking-widest text-[#D9CCB4] uppercase mb-2.5 tabular-nums">
          <span>YOU → CMB · Sri Lanka</span>
          <span className="text-[#C9933B]">{Math.round(progress)}%</span>
        </div>
        <div className="h-1 w-full rounded-full bg-[#143529] border border-[#F2E8D5]/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#C9933B] to-[#F2E8D5] transition-[width] duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </footer>
    </div>
  );
}
