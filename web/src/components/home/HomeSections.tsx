"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useAppState } from "@/context/AppStateContext";
import { useCatalog } from "@/context/CatalogContext";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import {
  ArrowRightIcon,
  CheckIcon,
  StarIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

const REVIEW_KEYS = [
  { key: "r1" as const, initials: "KP", highlighted: false },
  { key: "r2" as const, initials: "ER", highlighted: true },
  { key: "r3" as const, initials: "DF", highlighted: false },
];

const TOPIC_KEYS = ["tour", "rental", "transfer", "custom"] as const;
type TopicKey = (typeof TOPIC_KEYS)[number];

const TUKTUK_IMG = "/imgs/Gemini_Generated_Image_9dc4cf1dccfb0943.jpeg";
const SCOOTER_IMG = "/imgs/Gemini_Generated_Image_5417cb42899f279d.jpeg";

function PinIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function PhoneIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  );
}

function MailIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <polyline points="3 7 12 13 21 7" />
    </svg>
  );
}

export function HomeSections() {
  const locale = useLocale() as AppLocale;
  const tRentals = useTranslations("rentals");
  const tReviews = useTranslations("reviews");
  const tContact = useTranslations("contactSection");
  const { formatPrice, openConversionModal, currency } = useAppState();
  const { rentalInventory } = useCatalog();
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactReply, setContactReply] = useState("");
  const [contactTopic, setContactTopic] = useState<TopicKey>("tour");
  const [contactMessage, setContactMessage] = useState("");
  const [activeRentalType, setActiveRentalType] = useState<"tuktuk" | "scooter">("tuktuk");

  const isRussian = locale === "ru";

  const spotlightRentals = [
    rentalInventory.find((v) => v.id === "bajaj-re-tuk") ?? rentalInventory[1],
    rentalInventory.find((v) => v.id === "honda-dio") ?? rentalInventory[0],
  ].filter(Boolean);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
  };

  const openDirectChat = (channel: "whatsapp" | "telegram") => {
    const topicLabel = tContact(`topics.${contactTopic}`);
    openConversionModal({
      channel,
      title: tContact("modalTitle"),
      lines: [
        { label: tContact("topicLabel"), value: topicLabel },
        { label: "Currency", value: currency },
      ],
      messagePreview: tContact("modalMessage", { topic: topicLabel }),
    });
  };

  return (
    <>
      {/* ================================================================= */}
      {/* 4. RENT A RIDE - SELF-DRIVE SCOOTERS & TUK-TUKS                   */}
      {/* ================================================================= */}
      <section
        aria-labelledby="rent-a-ride-heading"
        className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-4 pb-14 md:pb-20"
      >
        <div className="relative overflow-hidden rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/12 shadow-[0_24px_60px_rgba(13,38,28,0.20)] grid grid-cols-1 lg:grid-cols-12">
          {/* Left Copy & Primary Action (Distilled to Essentials) */}
          <div className="lg:col-span-5 p-7 sm:p-9 lg:p-11 flex flex-col justify-between gap-8">
            <div className="flex flex-col items-start gap-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E09F3E]">
                {tRentals("badge")}
              </span>

              <h2
                id="rent-a-ride-heading"
                className="font-display text-3xl sm:text-4xl xl:text-[42px] font-extrabold tracking-tight leading-[1.08] text-[#F7F1E5] text-balance"
              >
                {tRentals("headingLead")}{" "}
                <span className="text-[#E09F3E]">{tRentals("headingAccent")}</span>
              </h2>

              <ul className="flex flex-col gap-2 pt-1 text-sm text-[#C8D3CD]">
                {(["helmets", "insurance", "hubs"] as const).map((perkKey) => (
                  <li key={perkKey} className="inline-flex items-center gap-2.5">
                    <CheckIcon className="w-3.5 h-3.5 text-[#E09F3E] shrink-0" />
                    <span>{tRentals(`perks.${perkKey}`)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <Link
                href="/rentals"
                className="group inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-xs sm:text-sm font-bold shadow-lg transition-colors whitespace-nowrap"
              >
                <span>{tRentals("checkAvailability")}</span>
                <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
                  <ArrowRightIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </Link>

              <Link
                href="/fleet?vehicle=scooter"
                className="text-xs sm:text-sm font-semibold text-[#EFE6D5]/80 hover:text-[#E09F3E] underline underline-offset-4 decoration-[#EFE6D5]/30 hover:decoration-[#E09F3E] transition-colors whitespace-nowrap"
              >
                {tRentals("inspectFleet")}
              </Link>
            </div>
          </div>

          {/* Right Full-Bleed Vehicle Showcase + Compact Rate Selector */}
          <div className="lg:col-span-7 relative min-h-[380px] sm:min-h-[440px] lg:min-h-[480px] overflow-hidden border-t lg:border-t-0 lg:border-l border-[#EFE6D5]/12 bg-[#0D261C]">
            <Image
              src={TUKTUK_IMG}
              alt="Travelers smiling inside a red Bajaj RE tuk-tuk cruising along a palm-lined Sri Lankan coastal road"
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className={`object-cover object-center transition-all duration-700 ease-out ${
                activeRentalType === "tuktuk"
                  ? "opacity-100 scale-100"
                  : "opacity-0 scale-105"
              }`}
            />
            <Image
              src={SCOOTER_IMG}
              alt="Group of travelers riding Honda Dio scooters along a sunny Sri Lankan beach road"
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className={`object-cover object-center transition-all duration-700 ease-out ${
                activeRentalType === "scooter"
                  ? "opacity-100 scale-100"
                  : "opacity-0 scale-105"
              }`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(13, 38, 28, 0.04) 0%, rgba(13, 38, 28, 0.14) 55%, rgba(13, 38, 28, 0.84) 100%)",
              }}
            />

            <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-end">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {spotlightRentals.map((vehicle) => {
                  const isScooter = vehicle.type === "scooter";
                  const cardType: "tuktuk" | "scooter" = isScooter ? "scooter" : "tuktuk";
                  const isActive = activeRentalType === cardType;
                  const thumbSrc = isScooter ? SCOOTER_IMG : TUKTUK_IMG;
                  const thumbAlt = isScooter
                    ? "Travelers riding Honda Dio scooters on the Sri Lankan coast"
                    : "Red Bajaj RE tuk-tuk driving along a palm-lined coastal road";

                  return (
                    <Link
                      key={vehicle.id}
                      href={`/rentals?type=${vehicle.type}`}
                      onMouseEnter={() => setActiveRentalType(cardType)}
                      onFocus={() => setActiveRentalType(cardType)}
                      className={`group rounded-2xl backdrop-blur-md border p-3 flex items-center gap-3 transition-all duration-300 ${
                        isActive
                          ? "bg-[#FDFEFD] border-[#C79940] shadow-[0_12px_28px_rgba(9,60,47,0.22)]"
                          : "bg-[#FDFEFD]/90 hover:bg-[#FDFEFD] border-white/80 hover:border-[#C79940]/80 shadow-md"
                      }`}
                    >
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-[#093C2F]/10 shrink-0 bg-[#FFFDFC]">
                        <Image
                          src={thumbSrc}
                          alt={thumbAlt}
                          fill
                          sizes="48px"
                          className="object-cover object-center transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block font-display text-sm font-bold text-[#093C2F] truncate">
                          {vehicle.name}
                        </span>
                        <span className="mt-0.5 inline-flex items-baseline gap-1 text-xs">
                          <span className="font-display font-extrabold text-[#A0762A] tabular-nums whitespace-nowrap">
                            {formatPrice(vehicle.dailyRateLkr)}
                          </span>
                          <span className="text-[11px] text-[#093C2F]/60 whitespace-nowrap">
                            / {tRentals("perDay")}
                          </span>
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. HOW IT WORKS - INTERACTIVE ANIMATED LIVE FLOW PREVIEW          */}
      {/* ================================================================= */}
      <HowItWorksSection />

      {/* ================================================================= */}
      {/* 6. TRAVELER REVIEWS - VERIFIED GUEST STORIES                      */}
      {/* ================================================================= */}
      <section
        aria-labelledby="traveler-reviews-heading"
        className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-4 pb-14 md:pb-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 md:mb-10">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A0762A]">
                {tReviews("eyebrow")}
              </span>
            </div>
            <h2
              id="traveler-reviews-heading"
              className="font-display text-3xl sm:text-4xl md:text-[42px] font-extrabold tracking-tight text-[#0D261C] leading-[1.08]"
            >
              {tReviews("headingLead")}{" "}
              <span className="text-[#C79940]">{tReviews("headingAccent")}</span>
            </h2>
            <p className="text-sm sm:text-base text-[#465C50] mt-2.5 leading-relaxed text-pretty">
              {tReviews("subtitle")}
            </p>
          </div>

          <div className="self-start md:self-end inline-flex items-center gap-3 rounded-full bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/15 px-5 py-2.5 shadow-md shrink-0">
            <div className="flex items-center gap-0.5 text-[#E09F3E]" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, idx) => (
                <StarIcon key={idx} className="w-3.5 h-3.5" />
              ))}
            </div>
            <span className="font-display font-extrabold text-sm text-[#F7F1E5] tabular-nums">
              4.9
            </span>
            <span className="text-xs text-[#C8D3CD] tabular-nums">{tReviews("summary")}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {REVIEW_KEYS.map((review) => (
            <article
              key={review.key}
              className={`rounded-[26px] p-6 sm:p-7 flex flex-col justify-between gap-6 border transition-all duration-300 ${
                review.highlighted
                  ? "bg-[#0D261C] text-[#F7F1E5] border-[#D4A017]/50 shadow-[0_22px_52px_rgba(13,38,28,0.22)]"
                  : "bg-[#FFFDFC] text-[#0D261C] border-[#D4C4A8]/75 shadow-[0_14px_36px_rgba(13,38,28,0.06)]"
              }`}
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-0.5 text-[#E09F3E]"
                    aria-label="5 out of 5 stars"
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <StarIcon key={idx} className="w-4 h-4" />
                    ))}
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                      review.highlighted
                        ? "bg-[#15382A] text-[#E09F3E] border border-[#EFE6D5]/15"
                        : "bg-[#F7F1E5] text-[#A0762A] border border-[#D4C4A8]/70"
                    }`}
                  >
                    {tReviews(`items.${review.key}.trip`)}
                  </span>
                </div>

                <p
                  className={`text-sm sm:text-[15px] leading-relaxed text-pretty ${
                    review.highlighted ? "text-[#EFE6D5]" : "text-[#15382A]"
                  }`}
                >
                  &ldquo;{tReviews(`items.${review.key}.quote`)}&rdquo;
                </p>
              </div>

              <div
                className={`pt-4 border-t flex items-center justify-between gap-3 ${
                  review.highlighted ? "border-[#EFE6D5]/15" : "border-[#D4C4A8]/55"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-full font-display text-xs font-extrabold flex items-center justify-center shrink-0 ${
                      review.highlighted
                        ? "bg-[#D4A017] text-[#0D261C]"
                        : "bg-[#0D261C] text-[#E09F3E]"
                    }`}
                  >
                    {review.initials}
                  </span>
                  <div className="min-w-0">
                    <span
                      className={`block font-display text-sm font-bold truncate ${
                        review.highlighted ? "text-[#F7F1E5]" : "text-[#0D261C]"
                      }`}
                    >
                      {tReviews(`items.${review.key}.author`)}
                    </span>
                    <span
                      className={`block text-[11px] ${
                        review.highlighted ? "text-[#C8D3CD]" : "text-[#465C50]"
                      }`}
                    >
                      {tReviews(`items.${review.key}.meta`)}
                    </span>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                    review.highlighted ? "text-[#E09F3E]" : "text-[#A0762A]"
                  }`}
                >
                  <CheckIcon className="w-3.5 h-3.5" />
                  <span>{tReviews("verified")}</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. CONTACT US - SPLIT EDITORIAL COLOMBO DESK & INQUIRY FORM       */}
      {/* ================================================================= */}
      <section
        id="contact"
        aria-labelledby="contact-section-heading"
        className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-4 pb-10 md:pb-16"
      >
        <div className="rounded-[28px] overflow-hidden border border-[#D4C4A8]/80 shadow-[0_24px_60px_rgba(13,38,28,0.14)] grid grid-cols-1 lg:grid-cols-12">
          {/* Left Dark Evergreen Desk Info Panel */}
          <div className="lg:col-span-5 bg-[#0D261C] text-[#F7F1E5] p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7">
            <div className="flex flex-col items-start gap-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#D4A017] text-[#0D261C] text-[11px] font-bold uppercase tracking-[0.16em]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0D261C]" aria-hidden="true" />
                <span>{tContact("badge")}</span>
              </span>

              <h2
                id="contact-section-heading"
                className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.08] text-[#F7F1E5]"
              >
                {tContact("headingLead")}{" "}
                <span className="text-[#E09F3E]">{tContact("headingAccent")}</span>
              </h2>

              <p className="text-sm text-[#C8D3CD] leading-relaxed text-pretty">
                {tContact("description")}
              </p>

              <div className="w-full flex flex-col gap-3 pt-2">
                <div className="rounded-2xl bg-[#15382A] border border-[#EFE6D5]/10 px-4 py-3 flex items-center gap-3.5">
                  <span className="w-9 h-9 rounded-xl bg-[#0D261C] text-[#E09F3E] flex items-center justify-center shrink-0">
                    <PinIcon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#C8D3CD]">
                      {tContact("officeLabel")}
                    </span>
                    <span className="block text-xs sm:text-sm font-medium text-[#F7F1E5] truncate">
                      {tContact("officeValue")}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#15382A] border border-[#EFE6D5]/10 px-4 py-3 flex items-center gap-3.5">
                  <span className="w-9 h-9 rounded-xl bg-[#0D261C] text-[#E09F3E] flex items-center justify-center shrink-0">
                    <PhoneIcon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#C8D3CD]">
                      {tContact("hotlineLabel")}
                    </span>
                    <span className="block text-xs sm:text-sm font-medium text-[#F7F1E5] tabular-nums">
                      +94 77 123 4567
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#15382A] border border-[#EFE6D5]/10 px-4 py-3 flex items-center gap-3.5">
                  <span className="w-9 h-9 rounded-xl bg-[#0D261C] text-[#E09F3E] flex items-center justify-center shrink-0">
                    <MailIcon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#C8D3CD]">
                      {tContact("emailLabel")}
                    </span>
                    <span className="block text-xs sm:text-sm font-medium text-[#F7F1E5] truncate">
                      hello@truewaylanka.lk
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Messenger Buttons (Telegram featured first for Russian visitors) */}
            <div className="flex flex-wrap items-center gap-2.5">
              {isRussian && (
                <button
                  type="button"
                  onClick={() => openDirectChat("telegram")}
                  className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#229ED9] hover:bg-[#1C8BC0] text-white text-xs sm:text-sm font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  <TelegramIcon className="w-4 h-4" />
                  <span>{tContact("chatTelegram")}</span>
                  <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
                    <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => openDirectChat("whatsapp")}
                className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{tContact("chatWhatsApp")}</span>
                <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
                  <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </button>
            </div>
          </div>

          {/* Right Warm Ivory Inquiry Form Panel */}
          <form
            onSubmit={handleContactSubmit}
            className="lg:col-span-7 bg-[#FFFDFC] p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6"
          >
            <div className="flex flex-col gap-5">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0D261C]">
                  {tContact("formTitle")}
                </h3>
                <p className="text-xs sm:text-sm text-[#465C50] mt-1">
                  {tContact("formSubtitle")}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#465C50]">
                  {tContact("topicLabel")}
                </span>
                <div className="flex flex-wrap gap-2">
                  {TOPIC_KEYS.map((topicKey) => {
                    const active = contactTopic === topicKey;
                    return (
                      <button
                        key={topicKey}
                        type="button"
                        onClick={() => {
                          setContactTopic(topicKey);
                          setContactSubmitted(false);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          active
                            ? "bg-[#0D261C] text-[#F7F1E5] border-[#0D261C] shadow-xs"
                            : "bg-white text-[#15382A] border-[#D4C4A8]/80 hover:border-[#0D261C]"
                        }`}
                      >
                        {tContact(`topics.${topicKey}`)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-name" className="text-xs font-semibold text-[#0D261C]">
                    {tContact("nameLabel")}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => {
                      setContactName(e.target.value);
                      setContactSubmitted(false);
                    }}
                    placeholder={tContact("namePlaceholder")}
                    className="rounded-xl border border-[#D4C4A8] bg-white px-4 py-2.5 text-sm text-[#0D261C] placeholder:text-[#465C50]/55 focus:outline-none focus:border-[#0D261C] focus:ring-2 focus:ring-[#D4A017]/25 transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-reply" className="text-xs font-semibold text-[#0D261C]">
                    {tContact("replyLabel")}
                  </label>
                  <input
                    id="contact-reply"
                    type="text"
                    required
                    value={contactReply}
                    onChange={(e) => {
                      setContactReply(e.target.value);
                      setContactSubmitted(false);
                    }}
                    placeholder={tContact("replyPlaceholder")}
                    className="rounded-xl border border-[#D4C4A8] bg-white px-4 py-2.5 text-sm text-[#0D261C] placeholder:text-[#465C50]/55 focus:outline-none focus:border-[#0D261C] focus:ring-2 focus:ring-[#D4A017]/25 transition-all"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-msg" className="text-xs font-semibold text-[#0D261C]">
                  {tContact("messageLabel")}
                </label>
                <textarea
                  id="contact-msg"
                  rows={3}
                  required
                  value={contactMessage}
                  onChange={(e) => {
                    setContactMessage(e.target.value);
                    setContactSubmitted(false);
                  }}
                  placeholder={tContact("messagePlaceholder")}
                  className="rounded-xl border border-[#D4C4A8] bg-white px-4 py-3 text-sm text-[#0D261C] placeholder:text-[#465C50]/55 focus:outline-none focus:border-[#0D261C] focus:ring-2 focus:ring-[#D4A017]/25 transition-all resize-none"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#D4C4A8]/55 flex flex-wrap items-center justify-between gap-4">
              {contactSubmitted ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-[#0D261C]/8 border border-[#0D261C]/20 px-3.5 py-1.5 text-xs font-semibold text-[#0D261C]">
                  <CheckIcon className="w-4 h-4 text-[#16A34A]" />
                  <span>{tContact("sentConfirm")}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 text-xs text-[#465C50]">
                  <span className="w-2 h-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
                  <span>{tContact("replyTime")}</span>
                </span>
              )}

              <button
                type="submit"
                className="group inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-xs sm:text-sm font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{tContact("sendBtn")}</span>
                <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
                  <ArrowRightIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
