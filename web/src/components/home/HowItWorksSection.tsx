"use client";

import React, { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useAppState } from "@/context/AppStateContext";
import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  ArrowRightIcon,
  CarIcon,
  CheckIcon,
  SlidersIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

type StepKey = "s1" | "s2" | "s3";

const STEP_CONFIGS: { key: StepKey; num: string; icon: "sliders" | "messenger" | "check" }[] = [
  { key: "s1", num: "01", icon: "sliders" },
  { key: "s2", num: "02", icon: "messenger" },
  { key: "s3", num: "03", icon: "check" },
];

const DEMO_ROUTE_STOPS = ["Colombo", "Kandy", "Nuwara Eliya", "Ella"];
const AUTO_STEP_MS = 5200;

export function HowItWorksSection() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("howItWorks");
  const { formatPrice } = useAppState();
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const isRussian = locale === "ru";
  const sampleQuote = formatPrice(94000);
  const currentConfig = STEP_CONFIGS[activeStep];

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEP_CONFIGS.length);
    }, AUTO_STEP_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-4 pb-14 md:pb-20"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 md:mb-10">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A0762A]">
              {t("eyebrow")}
            </span>
          </div>
          <h2
            id="how-it-works-heading"
            className="font-display text-3xl sm:text-4xl md:text-[42px] font-extrabold tracking-tight text-[#0D261C] leading-[1.08]"
          >
            {t("headingLead")} <span className="text-[#C79940]">{t("headingAccent")}</span>
          </h2>
          <p className="text-sm sm:text-base text-[#465C50] mt-2.5 leading-relaxed text-pretty">
            {t("subtitle")}
          </p>
        </div>

        <Link
          href="/build-your-trip"
          className="group self-start md:self-end inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5] text-xs sm:text-sm font-semibold shadow-md transition-colors whitespace-nowrap shrink-0"
        >
          <span>{t("tryBuilder")}</span>
          <span className="w-8 h-8 rounded-full bg-[#D4A017] group-hover:bg-[#E09F3E] text-[#0D261C] flex items-center justify-center transition-colors">
            <ArrowRightIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>

      {/* MOBILE COMPACT 3-STEP SELECTOR (< lg) */}
      <div
        role="tablist"
        aria-label={t("eyebrow")}
        className="grid grid-cols-3 gap-2 mb-4 lg:hidden"
      >
        {STEP_CONFIGS.map((step, idx) => {
          const isActive = idx === activeStep;
          return (
            <button
              key={step.num}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveStep(idx)}
              className={`relative overflow-hidden rounded-2xl px-3 py-2.5 text-left border transition-all cursor-pointer ${
                isActive
                  ? "bg-[#0D261C] text-[#F7F1E5] border-[#D4A017] shadow-md"
                  : "bg-[#FFFDFC] text-[#15382A] border-[#D4C4A8]/80"
              }`}
            >
              <span
                className={`block text-[10px] font-bold uppercase tracking-widest tabular-nums ${
                  isActive ? "text-[#E09F3E]" : "text-[#A0762A]"
                }`}
              >
                {step.num}
              </span>
              <span className="block font-display text-xs font-bold leading-snug truncate mt-0.5">
                {t(`steps.${step.key}.short`)}
              </span>
              {isActive && !isPaused && (
                <span
                  key={`mob-bar-${activeStep}`}
                  aria-hidden="true"
                  className="flow-progress-fill absolute inset-x-0 bottom-0 h-[3px] bg-[#E09F3E]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* INTERACTIVE SPLIT FLOW: LEFT STEPPER + RIGHT LIVE PREVIEW STAGE */}
      <div
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* LEFT COLUMN (lg+): Animated Vertical Stepper */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between gap-3.5 relative">
          {STEP_CONFIGS.map((step, idx) => {
            const isActive = idx === activeStep;
            const isCompleted = idx < activeStep;
            return (
              <button
                key={step.num}
                type="button"
                onClick={() => setActiveStep(idx)}
                aria-current={isActive ? "step" : undefined}
                className={`group relative overflow-hidden rounded-[24px] p-5 text-left border transition-all duration-400 cursor-pointer flex-1 flex flex-col justify-between gap-3 ${
                  isActive
                    ? "bg-[#FFFDFC] border-[#D4A017] shadow-[0_18px_42px_rgba(13,38,28,0.10)]"
                    : "bg-[#FFFDFC]/65 border-[#D4C4A8]/65 hover:border-[#0D261C]/35 hover:bg-[#FFFDFC]"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-300 ${
                      isActive
                        ? "bg-[#0D261C] text-[#E09F3E] shadow-sm"
                        : isCompleted
                          ? "bg-[#15382A]/12 text-[#0D261C]"
                          : "bg-[#F7F1E5] text-[#465C50] group-hover:bg-[#0D261C]/10 group-hover:text-[#0D261C]"
                    }`}
                  >
                    {step.icon === "sliders" && <SlidersIcon className="w-5 h-5" />}
                    {step.icon === "messenger" &&
                      (isRussian ? (
                        <TelegramIcon className="w-5 h-5" />
                      ) : (
                        <WhatsAppIcon className="w-5 h-5" />
                      ))}
                    {step.icon === "check" && <CheckIcon className="w-5 h-5" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold uppercase tracking-[0.16em] tabular-nums ${
                          isActive ? "text-[#A0762A]" : "text-[#465C50]/70"
                        }`}
                      >
                        {step.num} · {t(`steps.${step.key}.pill`)}
                      </span>
                      <span
                        className={`w-2 h-2 rounded-full transition-colors ${
                          isActive
                            ? "bg-[#D4A017]"
                            : isCompleted
                              ? "bg-[#0D261C]/40"
                              : "bg-[#D4C4A8]"
                        }`}
                      />
                    </div>

                    <h3
                      className={`font-display text-lg font-extrabold tracking-tight mt-1 leading-snug transition-colors ${
                        isActive ? "text-[#0D261C]" : "text-[#15382A]/85"
                      }`}
                    >
                      {t(`steps.${step.key}.title`)}
                    </h3>

                    <p className="text-xs sm:text-[13px] text-[#465C50] leading-relaxed mt-1.5 text-pretty">
                      {t(`steps.${step.key}.desc`)}
                    </p>
                  </div>
                </div>

                {isActive && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[3px] bg-[#D4C4A8]/35"
                  >
                    <div
                      key={`desk-bar-${activeStep}-${isPaused ? "paused" : "run"}`}
                      className={
                        isPaused
                          ? "h-full w-full bg-[#D4A017]/75"
                          : "flow-progress-fill h-full w-full bg-[#D4A017]"
                      }
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* RIGHT COLUMN: Dark Evergreen Animated Live Preview Stage */}
        <div className="lg:col-span-7 rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/14 shadow-[0_24px_60px_rgba(13,38,28,0.22)] overflow-hidden flex flex-col justify-between min-h-[430px] sm:min-h-[470px]">
          <div className="px-5 sm:px-7 py-4 border-b border-[#EFE6D5]/12 bg-[#15382A]/65 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E09F3E] shrink-0" aria-hidden="true" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E09F3E] tabular-nums shrink-0">
                {t("stepCounter", { num: currentConfig.num })}
              </span>
              <span className="text-[#EFE6D5]/30" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-semibold text-[#F7F1E5] truncate">
                {t(`steps.${currentConfig.key}.stage`)}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 mr-1">
                {STEP_CONFIGS.map((s, idx) => (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    aria-label={t(`steps.${s.key}.title`)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeStep
                        ? "w-6 bg-[#E09F3E]"
                        : "w-1.5 bg-[#EFE6D5]/25 hover:bg-[#EFE6D5]/55"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? "Play" : "Pause"}
                className="w-7 h-7 rounded-full bg-[#0D261C]/80 hover:bg-[#0D261C] border border-[#EFE6D5]/18 text-[#F7F1E5] flex items-center justify-center transition-colors cursor-pointer"
              >
                {isPaused ? (
                  <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <polygon points="7 5 19 12 7 19 7 5" />
                  </svg>
                ) : (
                  <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="6" y="5" width="4" height="14" rx="1" />
                    <rect x="14" y="5" width="4" height="14" rx="1" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Step Summary Caption */}
          <div className="px-5 pt-4 lg:hidden">
            <h3 className="font-display text-lg font-extrabold text-[#F7F1E5]">
              {t(`steps.${currentConfig.key}.title`)}
            </h3>
            <p className="text-xs text-[#C8D3CD] mt-1 leading-relaxed">
              {t(`steps.${currentConfig.key}.desc`)}
            </p>
          </div>

          <div className="flex-1 p-5 sm:p-7 flex flex-col justify-center">
            {activeStep === 0 && (
              <div key="stage-0" className="flow-stage-enter flex flex-col gap-5">
                <div className="rounded-2xl bg-[#15382A]/85 border border-[#EFE6D5]/12 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#C8D3CD]">
                      {t("demo.selectedRoute")}
                    </span>
                    <span className="text-[11px] font-semibold text-[#E09F3E]">
                      {t("demo.duration")}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {DEMO_ROUTE_STOPS.map((stop, idx) => (
                      <React.Fragment key={stop}>
                        <span
                          className="flow-chip-reveal inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0D261C] border border-[#D4A017]/55 text-xs font-semibold text-[#F7F1E5]"
                          style={{ animationDelay: `${80 + idx * 140}ms` }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E09F3E]" />
                          <span>{stop}</span>
                        </span>
                        {idx < DEMO_ROUTE_STOPS.length - 1 && (
                          <span
                            className="flow-chip-reveal text-[#E09F3E]/75 text-xs font-bold"
                            style={{ animationDelay: `${150 + idx * 140}ms` }}
                            aria-hidden="true"
                          >
                            →
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    className="flow-chip-reveal rounded-2xl bg-[#15382A]/85 border border-[#D4A017]/45 p-4 flex items-center gap-3.5"
                    style={{ animationDelay: "320ms" }}
                  >
                    <span className="w-10 h-10 rounded-xl bg-[#0D261C] text-[#E09F3E] flex items-center justify-center shrink-0">
                      <CarIcon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] uppercase tracking-wider text-[#C8D3CD]">
                        {t("demo.privateVehicle")}
                      </span>
                      <span className="block font-display text-sm font-bold text-[#F7F1E5] truncate">
                        {t("demo.vehicleValue")}
                      </span>
                    </div>
                  </div>

                  <div
                    className="flow-chip-reveal rounded-2xl bg-[#15382A]/85 border border-[#EFE6D5]/12 p-4 flex items-center gap-3.5"
                    style={{ animationDelay: "440ms" }}
                  >
                    <span className="w-10 h-10 rounded-xl bg-[#0D261C] text-[#E09F3E] flex items-center justify-center shrink-0">
                      <SlidersIcon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] uppercase tracking-wider text-[#C8D3CD]">
                        {t("demo.stayPref")}
                      </span>
                      <span className="block font-display text-sm font-bold text-[#F7F1E5] truncate">
                        {t("demo.stayValue")}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className="flow-chip-reveal rounded-2xl bg-[#F7F1E5] text-[#0D261C] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-lg"
                  style={{ animationDelay: "560ms" }}
                >
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#465C50]">
                      {t("demo.estimateLabel")}
                    </span>
                    <span className="block font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D261C] tabular-nums mt-0.5">
                      {sampleQuote}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0D261C] text-[#E09F3E] text-[11px] font-bold">
                    <CheckIcon className="w-3.5 h-3.5" />
                    <span>{t("demo.noHiddenFees")}</span>
                  </span>
                </div>
              </div>
            )}

            {activeStep === 1 && (
              <div key="stage-1" className="flow-stage-enter flex flex-col gap-4">
                <div className="rounded-2xl bg-[#15382A] border border-[#EFE6D5]/12 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <BrandLogo
                      className="w-9 h-9 ring-1 ring-[#D4A017]/60 shrink-0"
                      sizes="36px"
                    />
                    <div className="min-w-0">
                      <span className="block font-display text-sm font-bold text-[#F7F1E5] truncate">
                        {t("demo.deskName")}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#4ADE80]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" />
                        <span>{t("demo.deskOnline")}</span>
                      </span>
                    </div>
                  </div>
                  <span
                    className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 ${
                      isRussian ? "bg-[#229ED9]" : "bg-[#16A34A]"
                    }`}
                  >
                    {isRussian ? (
                      <TelegramIcon className="w-4 h-4" />
                    ) : (
                      <WhatsAppIcon className="w-4 h-4" />
                    )}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <div
                    className="flow-chip-reveal self-end max-w-[88%] rounded-2xl rounded-tr-sm bg-[#D4A017] text-[#0D261C] px-4 py-3 shadow-md"
                    style={{ animationDelay: "120ms" }}
                  >
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0D261C]/70 mb-1">
                      {t("demo.youTag")}
                    </span>
                    <p className="text-xs sm:text-[13px] font-semibold leading-relaxed">
                      {t("demo.youMsg", { price: sampleQuote })}
                    </p>
                  </div>

                  <div
                    className="flow-chip-reveal self-start inline-flex items-center gap-1.5 rounded-full bg-[#15382A] border border-[#EFE6D5]/12 px-3.5 py-2"
                    style={{ animationDelay: "420ms" }}
                    aria-hidden="true"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E09F3E] flow-typing-dot-1" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E09F3E] flow-typing-dot-2" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E09F3E] flow-typing-dot-3" />
                  </div>

                  <div
                    className="flow-chip-reveal self-start max-w-[90%] rounded-2xl rounded-tl-sm bg-[#F7F1E5] text-[#0D261C] px-4 py-3.5 shadow-lg"
                    style={{ animationDelay: "740ms" }}
                  >
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#A0762A] mb-1">
                      {t("demo.agentTag")}
                    </span>
                    <p className="text-xs sm:text-[13px] font-medium leading-relaxed text-[#15382A]">
                      {t("demo.agentMsg")}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div key="stage-2" className="flow-stage-enter flex flex-col gap-4">
                <div className="rounded-2xl bg-[#FFFDFC] text-[#0D261C] p-5 sm:p-6 shadow-xl border border-[#D4A017]/50">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4C4A8]/60">
                    <div className="flex items-center gap-3">
                      <span className="w-11 h-11 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center shrink-0 shadow-sm">
                        <svg
                          className="w-5 h-5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M5 13l4.5 4.5L19 7.5" className="flow-check-draw" />
                        </svg>
                      </span>
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#16A34A]">
                          {t("demo.confirmedTag")}
                        </span>
                        <span className="block font-display text-lg font-extrabold text-[#0D261C] leading-tight">
                          {t("demo.passTitle")}
                        </span>
                      </div>
                    </div>

                    <span className="px-3 py-1 rounded-full bg-[#F7F1E5] border border-[#D4C4A8] text-[11px] font-bold tracking-wider text-[#0D261C] tabular-nums">
                      #TW-2048
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 py-4">
                    <div
                      className="flow-chip-reveal rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/50 px-3.5 py-2.5"
                      style={{ animationDelay: "160ms" }}
                    >
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#465C50]">
                        {t("demo.pickupLabel")}
                      </span>
                      <span className="block text-xs sm:text-sm font-bold text-[#0D261C] mt-0.5">
                        {t("demo.pickupValue")}
                      </span>
                    </div>

                    <div
                      className="flow-chip-reveal rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/50 px-3.5 py-2.5"
                      style={{ animationDelay: "260ms" }}
                    >
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#465C50]">
                        {t("demo.chauffeurLabel")}
                      </span>
                      <span className="block text-xs sm:text-sm font-bold text-[#0D261C] mt-0.5">
                        {t("demo.chauffeurValue")}
                      </span>
                    </div>

                    <div
                      className="flow-chip-reveal rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/50 px-3.5 py-2.5"
                      style={{ animationDelay: "360ms" }}
                    >
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#465C50]">
                        {t("demo.vehicleLabel")}
                      </span>
                      <span className="block text-xs sm:text-sm font-bold text-[#0D261C] mt-0.5">
                        {t("demo.vehiclePassValue")}
                      </span>
                    </div>

                    <div
                      className="flow-chip-reveal rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/50 px-3.5 py-2.5"
                      style={{ animationDelay: "460ms" }}
                    >
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#465C50]">
                        {t("demo.careLabel")}
                      </span>
                      <span className="block text-xs sm:text-sm font-bold text-[#0D261C] mt-0.5">
                        {t("demo.careValue")}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-dashed border-[#D4C4A8] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#465C50]">{t("demo.passNote")}</span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A017] text-[#0D261C] text-[11px] font-extrabold uppercase tracking-wider">
                      {t("demo.readyBadge")}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="px-5 sm:px-7 py-4 border-t border-[#EFE6D5]/12 bg-[#15382A]/45 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#C8D3CD]">
              {t(`steps.${currentConfig.key}.footerNote`)}
            </span>

            <Link
              href="/build-your-trip"
              className="group inline-flex items-center gap-2 text-xs font-bold text-[#E09F3E] hover:text-[#F7F1E5] transition-colors whitespace-nowrap"
            >
              <span>{t("startStep")}</span>
              <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
