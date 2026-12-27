"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/routing";
import type { AdventureExperience } from "@/data/adventures";
import {
  CheckIcon,
  CloseIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

interface AdventureDetailDrawerProps {
  adventure: AdventureExperience | null;
  isSelectedInDay: boolean;
  travelers: number;
  onTravelersChange: (next: number) => void;
  formatPrice: (amountLkr: number) => string;
  onClose: () => void;
  onToggleInDay: (id: string) => void;
  onBookSingle: (adventure: AdventureExperience, travelers: number) => void;
}

export function AdventureDetailDrawer({
  adventure,
  isSelectedInDay,
  travelers,
  onTravelersChange,
  formatPrice,
  onClose,
  onToggleInDay,
  onBookSingle,
}: AdventureDetailDrawerProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("adventurePage");

  useEffect(() => {
    if (!adventure) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [adventure, onClose]);

  if (!adventure) return null;

  const isRussian = locale === "ru";
  const unitPrice = formatPrice(adventure.pricePerPersonLkr);
  const totalPrice = formatPrice(adventure.pricePerPersonLkr * travelers);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0D261C]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-adventure-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl h-full bg-[#FFFDFC] text-[#0D261C] shadow-2xl border-l border-[#D4C4A8] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Photographic Banner */}
          <div className="relative h-64 sm:h-72 w-full bg-[#0D261C] overflow-hidden">
            <Image
              src={adventure.image}
              alt={adventure.imageAlt}
              fill
              sizes="(max-width: 768px) 100vw, 672px"
              className={`object-cover ${adventure.imagePositionClass} ${adventure.imageScaleClass}`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(13, 38, 28, 0.42) 0%, rgba(13, 38, 28, 0.14) 40%, rgba(13, 38, 28, 0.94) 100%)",
              }}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label={t("drawer.close")}
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#0D261C]/80 hover:bg-[#0D261C] border border-[#EFE6D5]/25 text-[#F7F1E5] flex items-center justify-center transition-colors cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>

            <div className="absolute inset-x-0 bottom-0 z-10 p-6 flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-[#FFFDFC]/95 px-3 py-1 text-xs font-semibold text-[#0D261C] tabular-nums">
                  {adventure.durationLabel}
                </span>
                <span className="inline-flex items-center rounded-full bg-[#D4A017] px-3 py-1 text-xs font-bold text-[#0D261C]">
                  {t(`filters.${adventure.difficulty}`)}
                </span>
                <span className="inline-flex items-center rounded-full bg-[#0D261C]/80 border border-[#EFE6D5]/20 px-3 py-1 text-xs font-medium text-[#EFE6D5]">
                  {adventure.region}
                </span>
              </div>
              <h2
                id="drawer-adventure-title"
                className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F7F1E5] leading-tight"
              >
                {adventure.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#C8D3CD]">{adventure.locationDetail}</p>
            </div>
          </div>

          {/* Drawer Body */}
          <div className="p-6 flex flex-col gap-7">
            {/* Overview + Key Specs */}
            <div className="flex flex-col gap-4">
              <p className="text-sm sm:text-[15px] text-[#465C50] leading-relaxed">
                {adventure.summary}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/70 p-3">
                  <span className="block text-[11px] font-medium text-[#465C50]">
                    {adventure.metricPrimaryLabel}
                  </span>
                  <span className="mt-1 block text-xs font-bold text-[#0D261C] tabular-nums">
                    {adventure.metricPrimaryValue}
                  </span>
                </div>

                <div className="rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/70 p-3">
                  <span className="block text-[11px] font-medium text-[#465C50]">
                    {adventure.metricSecondaryLabel}
                  </span>
                  <span className="mt-1 block text-xs font-bold text-[#0D261C] tabular-nums">
                    {adventure.metricSecondaryValue}
                  </span>
                </div>

                <div className="rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/70 p-3">
                  <span className="block text-[11px] font-medium text-[#465C50]">
                    {t("drawer.season")}
                  </span>
                  <span className="mt-1 block text-xs font-bold text-[#0D261C] truncate">
                    {adventure.bestSeason}
                  </span>
                </div>

                <div className="rounded-xl bg-[#F7F1E5]/70 border border-[#D4C4A8]/70 p-3">
                  <span className="block text-[11px] font-medium text-[#465C50]">
                    {t("filters.difficultyLabel")}
                  </span>
                  <span className="mt-1 block text-xs font-bold text-[#0D261C] tabular-nums">
                    {t("drawer.minAge", { age: adventure.minAge })}
                  </span>
                </div>
              </div>
            </div>

            {/* Highlights */}
            <div className="flex flex-col gap-3">
              <h3 className="font-display text-sm font-bold text-[#0D261C]">
                {t("drawer.highlightsTitle")}
              </h3>
              <ul className="flex flex-col gap-2">
                {adventure.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#15382A] leading-relaxed"
                  >
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center shrink-0">
                      <CheckIcon className="w-3 h-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Session Timeline */}
            <div className="flex flex-col gap-3.5">
              <h3 className="font-display text-sm font-bold text-[#0D261C]">
                {t("drawer.timelineTitle")}
              </h3>
              <ol className="relative border-l border-[#D4C4A8] ml-2.5 pl-5 flex flex-col gap-4">
                {adventure.timeline.map((step) => (
                  <li key={step.phase} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[25px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#D4A017] ring-4 ring-[#FFFDFC]"
                    />
                    <span className="block text-[11px] font-semibold text-[#A0762A] tabular-nums">
                      {step.phase}
                    </span>
                    <span className="block text-sm font-bold text-[#0D261C] mt-0.5">
                      {step.title}
                    </span>
                    <p className="text-xs sm:text-sm text-[#465C50] leading-relaxed mt-1">
                      {step.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Included Gear & What to Pack */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#F7F1E5]/65 border border-[#D4C4A8]/80 p-4 flex flex-col gap-2.5">
                <h3 className="font-display text-xs font-bold text-[#0D261C]">
                  {t("drawer.gearTitle")}
                </h3>
                <ul className="flex flex-col gap-2">
                  {adventure.includedGear.map((gear) => (
                    <li
                      key={gear}
                      className="flex items-start gap-2 text-xs text-[#15382A] leading-relaxed"
                    >
                      <CheckIcon className="w-3.5 h-3.5 text-[#168A5B] shrink-0 mt-0.5" />
                      <span>{gear}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#FFFDFC] border border-[#D4C4A8]/80 p-4 flex flex-col gap-2.5">
                <h3 className="font-display text-xs font-bold text-[#0D261C]">
                  {t("drawer.bringTitle")}
                </h3>
                <ul className="flex flex-col gap-2">
                  {adventure.whatToBring.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-[#465C50] leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#A0762A] shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Booking Footer */}
        <div className="border-t border-[#D4C4A8] bg-[#F7F1E5]/95 px-6 py-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#465C50]">
                {t("drawer.travelers")}
              </span>
              <div className="inline-flex items-center rounded-full border border-[#D4C4A8] bg-[#FFFDFC] p-0.5">
                <button
                  type="button"
                  onClick={() => onTravelersChange(Math.max(1, travelers - 1))}
                  aria-label="Decrease travelers"
                  className="w-7 h-7 rounded-full hover:bg-[#EFE6D5] text-[#0D261C] text-sm font-bold flex items-center justify-center transition-colors cursor-pointer"
                >
                  −
                </button>
                <span className="w-8 text-center text-xs font-bold text-[#0D261C] tabular-nums">
                  {travelers}
                </span>
                <button
                  type="button"
                  onClick={() => onTravelersChange(Math.min(12, travelers + 1))}
                  aria-label="Increase travelers"
                  className="w-7 h-7 rounded-full hover:bg-[#EFE6D5] text-[#0D261C] text-sm font-bold flex items-center justify-center transition-colors cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="text-right">
              <span className="block text-[11px] font-medium text-[#465C50] tabular-nums">
                {t("drawer.perPersonNote", { rate: unitPrice, count: travelers })}
              </span>
              <span className="font-display text-xl font-extrabold text-[#0D261C] tabular-nums">
                {totalPrice}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={() => onBookSingle(adventure, travelers)}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                isRussian
                  ? "bg-[#229ED9] hover:bg-[#1C8BC0] text-white"
                  : "bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5]"
              }`}
            >
              {isRussian ? (
                <TelegramIcon className="w-4 h-4" />
              ) : (
                <WhatsAppIcon className="w-4 h-4 text-[#4ADE80]" />
              )}
              <span>
                {isRussian ? t("drawer.reserveTelegram") : t("drawer.reserveWhatsApp")}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onToggleInDay(adventure.id)}
              className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                isSelectedInDay
                  ? "bg-[#D4A017] border-[#D4A017] text-[#0D261C]"
                  : "bg-[#FFFDFC] hover:bg-[#EFE6D5] border-[#D4C4A8] text-[#0D261C]"
              }`}
            >
              {isSelectedInDay && <CheckIcon className="w-4 h-4" />}
              <span>
                {isSelectedInDay ? t("drawer.addedToDay") : t("drawer.addToDay")}
              </span>
            </button>
          </div>

          <p className="text-[11px] text-[#465C50] text-center">
            {t("drawer.noPrepayment")}
          </p>
        </div>
      </div>
    </div>
  );
}
