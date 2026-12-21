"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/routing";
import type { RentalVehicle } from "@/data/rentals";
import {
  CheckIcon,
  CloseIcon,
  ScooterIcon,
  TelegramIcon,
  TukTukIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

interface RentalQuickReserveDrawerProps {
  vehicle: RentalVehicle | null;
  location: string;
  pickupDate: string;
  returnDate: string;
  rentalDays: number;
  formatPrice: (lkr: number) => string;
  onClose: () => void;
  onReserve: (vehicle: RentalVehicle) => void;
}

export function RentalQuickReserveDrawer({
  vehicle,
  location,
  pickupDate,
  returnDate,
  rentalDays,
  formatPrice,
  onClose,
  onReserve,
}: RentalQuickReserveDrawerProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("rentalsPage.drawer");

  useEffect(() => {
    if (!vehicle) return;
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
  }, [vehicle, onClose]);

  if (!vehicle) return null;

  const isRussian = locale === "ru";
  const totalLkr = rentalDays * vehicle.dailyRateLkr;
  const perks = [t("perk1"), t("perk2"), t("perk3"), t("perk4")];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D261C]/60 backdrop-blur-xs flex justify-end items-end md:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rental-drawer-title"
      onClick={onClose}
    >
      <aside
        className="w-full md:w-[440px] max-h-[90vh] md:max-h-none bg-[#FFFDFC] text-[#0D261C] border-t md:border-t-0 md:border-l border-[#D4C4A8] rounded-t-[24px] md:rounded-none shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Photographic Banner */}
          <div className="relative h-48 w-full bg-[#0D261C]">
            <Image
              src={vehicle.image}
              alt={vehicle.imageAlt}
              fill
              sizes="440px"
              className={`object-cover ${vehicle.imageClass ?? "object-center"}`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(13, 38, 28, 0.42) 0%, rgba(13, 38, 28, 0.16) 40%, rgba(13, 38, 28, 0.94) 100%)",
              }}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label={t("close")}
              className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-[#0D261C]/80 hover:bg-[#0D261C] border border-[#EFE6D5]/25 text-[#F7F1E5] flex items-center justify-center transition-colors cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>

            <div className="absolute inset-x-0 bottom-0 z-10 p-5 flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E09F3E]">
                {vehicle.type === "scooter" ? (
                  <ScooterIcon className="w-3.5 h-3.5" />
                ) : (
                  <TukTukIcon className="w-3.5 h-3.5" />
                )}
                <span>{t("eyebrow")}</span>
              </span>
              <h2
                id="rental-drawer-title"
                className="font-display text-2xl font-extrabold text-[#F7F1E5] leading-tight"
              >
                {vehicle.name}
              </h2>
              <span className="text-xs text-[#C8D3CD]">
                {vehicle.engine} · {vehicle.transmission}
              </span>
            </div>
          </div>

          {/* Summary Details */}
          <div className="p-5 flex flex-col gap-5">
            <div className="rounded-2xl border border-[#D4C4A8]/80 bg-[#F7F1E5]/65 p-4 flex flex-col gap-2.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#465C50]">{t("pickupHub")}</span>
                <span className="font-semibold text-[#0D261C]">{location}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#465C50]">{t("dates")}</span>
                <span className="font-semibold text-[#0D261C] tabular-nums">
                  {pickupDate} → {returnDate}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#465C50]">{t("duration")}</span>
                <span className="font-semibold text-[#0D261C] tabular-nums">
                  {t("daysValue", { days: rentalDays })}
                </span>
              </div>
            </div>

            {/* Price Breakdown Card */}
            <div className="rounded-2xl bg-[#0D261C] text-[#F7F1E5] p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs text-[#C8D3CD] tabular-nums">
                <span>
                  {t("rateCalc", {
                    days: rentalDays,
                    rate: formatPrice(vehicle.dailyRateLkr),
                  })}
                </span>
                <span className="font-semibold text-[#F7F1E5]">
                  {formatPrice(totalLkr)}
                </span>
              </div>
              <div className="pt-2.5 border-t border-[#EFE6D5]/14 flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-[#C8D3CD]">
                  {t("estimatedTotal")}
                </span>
                <span className="font-display text-2xl font-extrabold text-[#E09F3E] tabular-nums">
                  {formatPrice(totalLkr)}
                </span>
              </div>
            </div>

            {/* Included Perks */}
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-[#A0762A]">
                {t("perksTitle")}
              </span>
              <ul className="flex flex-col gap-2">
                {perks.map((perk) => (
                  <li
                    key={perk}
                    className="flex items-start gap-2 text-xs sm:text-sm text-[#0D261C]"
                  >
                    <CheckIcon className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sticky Footer CTA */}
        <div className="border-t border-[#D4C4A8] bg-[#FFFDFC] p-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onReserve(vehicle)}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-full text-white text-sm font-bold py-3 px-5 shadow-md transition-opacity hover:opacity-90 cursor-pointer ${
              isRussian ? "bg-[#229ED9]" : "bg-[#16A34A]"
            }`}
          >
            {isRussian ? (
              <TelegramIcon className="w-4 h-4" />
            ) : (
              <WhatsAppIcon className="w-4 h-4" />
            )}
            <span>
              {isRussian ? t("reserveTelegram") : t("reserveWhatsApp")}
            </span>
          </button>
          <span className="text-[11px] text-[#465C50] text-center">
            {t("noPrepayment")}
          </span>
        </div>
      </aside>
    </div>
  );
}
