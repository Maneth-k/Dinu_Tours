"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { SITE_URL, type AppLocale } from "@/i18n/routing";
import { DESTINATIONS } from "@/data/destinations";
import { encodeSharedTrip, type SharedTripConfig } from "@/lib/tripShare";
import {
  CheckIcon,
  CloseIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

interface ShareTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  baseConfig: SharedTripConfig;
  nights: number;
  totalTravelers: number;
  vehicleName: string;
  staySummary: string;
  totalFormatted: string;
  perPersonFormatted: string;
  initialTripName?: string;
  initialSenderName?: string;
  initialNote?: string;
}

function CopyIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function ShareArrowIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
      <line x1="15.4" y1="6.5" x2="8.6" y2="10.5" />
    </svg>
  );
}

export function ShareTripModal({
  isOpen,
  onClose,
  baseConfig,
  nights,
  totalTravelers,
  vehicleName,
  staySummary,
  totalFormatted,
  perPersonFormatted,
  initialTripName = "",
  initialSenderName = "",
  initialNote = "",
}: ShareTripModalProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("tripBuilder.shareModal");
  const tConfirm = useTranslations("tripBuilder.confirmModal");

  const [tripName, setTripName] = useState(initialTripName);
  const [senderName, setSenderName] = useState(initialSenderName);
  const [note, setNote] = useState(initialNote);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  const routeText = useMemo(
    () =>
      baseConfig.st
        .map((id) => DESTINATIONS.find((d) => d.id === id)?.name ?? id)
        .join(" → "),
    [baseConfig.st],
  );

  const resolvedTitle = tripName.trim() || t("defaultTripName");

  const shareUrl = useMemo(() => {
    const token = encodeSharedTrip({
      ...baseConfig,
      tn: tripName.trim() || undefined,
      by: senderName.trim() || undefined,
      nt: note.trim() || undefined,
    });
    const origin =
      typeof window !== "undefined" ? window.location.origin : SITE_URL;
    const prefix = locale === "en" ? "" : `/${locale}`;
    return `${origin}${prefix}/build-your-trip?trip=${token}`;
  }, [baseConfig, tripName, senderName, note, locale]);

  const formattedChatText = useMemo(() => {
    const intro = senderName.trim()
      ? t("chatIntroWithSender", {
          sender: senderName.trim(),
          tripName: resolvedTitle,
        })
      : t("chatIntroAnon", { tripName: resolvedTitle });

    const lines = [
      intro,
      note.trim() ? `"${note.trim()}"` : null,
      `• ${tConfirm("route")}: ${routeText}`,
      `• ${tConfirm("dates")}: ${baseConfig.sd} → ${baseConfig.ed} (${nights}N)`,
      `• ${tConfirm("vehicle")}: ${vehicleName}`,
      `• ${tConfirm("accommodation")}: ${staySummary}`,
      `• ${t("totalBadge", { price: totalFormatted })} (${t("perPersonBadge", { price: perPersonFormatted })})`,
      "",
      `${t("chatFooter")} ${shareUrl}`,
    ].filter((line): line is string => line !== null);

    return lines.join("\n");
  }, [
    senderName,
    resolvedTitle,
    note,
    routeText,
    baseConfig.sd,
    baseConfig.ed,
    nights,
    vehicleName,
    staySummary,
    totalFormatted,
    perPersonFormatted,
    shareUrl,
    t,
    tConfirm,
  ]);

  if (!isOpen) return null;

  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopySummary = () => {
    navigator.clipboard?.writeText(formattedChatText).catch(() => {});
    setCopiedText(true);
    window.setTimeout(() => setCopiedText(false), 2000);
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: resolvedTitle,
        text: formattedChatText.replace(`\n\n${t("chatFooter")} ${shareUrl}`, ""),
        url: shareUrl,
      });
    } catch {
      // User dismissed native share sheet
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(formattedChatText)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(
    shareUrl,
  )}&text=${encodeURIComponent(
    formattedChatText.replace(`\n\n${t("chatFooter")} ${shareUrl}`, ""),
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D261C]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-trip-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[92vh] rounded-[24px] bg-[#FFFDFC] text-[#0D261C] border border-[#D4C4A8] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#D4C4A8]/70 flex items-start justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-[#A0762A]">
              {t("eyebrow")}
            </span>
            <h2
              id="share-trip-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-[#0D261C]"
            >
              {t("title")}
            </h2>
            <p className="text-xs text-[#465C50] leading-relaxed mt-0.5">
              {t("subtitle")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="w-9 h-9 rounded-full border border-[#D4C4A8] bg-[#F7F1E5]/70 hover:bg-[#EFE6D5] flex items-center justify-center text-[#0D261C] cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 flex flex-col gap-5">
          {/* Friend Preview Card (Dark Evergreen Boarding Pass Style) */}
          <div className="rounded-2xl bg-[#0D261C] text-[#F7F1E5] p-4 sm:p-5 border border-[#EFE6D5]/12 shadow-md flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold text-[#E09F3E]">
                  {senderName.trim()
                    ? `${t("previewHeading")} · ${senderName.trim()}`
                    : t("previewHeading")}
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#F7F1E5] leading-snug truncate mt-0.5">
                  {resolvedTitle}
                </h3>
              </div>
              <span className="inline-flex items-center rounded-full bg-[#D4A017] text-[#0D261C] px-3 py-1 text-[11px] font-bold tabular-nums shrink-0">
                {t("perPersonBadge", { price: perPersonFormatted })}
              </span>
            </div>

            {note.trim() && (
              <p className="text-xs text-[#EFE6D5]/90 bg-[#15382A] rounded-xl px-3 py-2 border border-[#EFE6D5]/10">
                &ldquo;{note.trim()}&rdquo;
              </p>
            )}

            <div className="text-xs text-[#EFE6D5] font-medium leading-relaxed">
              {routeText}
            </div>

            <div className="pt-2.5 border-t border-[#EFE6D5]/12 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#C8D3CD] tabular-nums">
              <span>
                {baseConfig.sd} → {baseConfig.ed} ({nights}N) · {totalTravelers} pax · {vehicleName}
              </span>
              <span className="font-display text-sm font-bold text-[#F7F1E5]">
                {t("totalBadge", { price: totalFormatted })}
              </span>
            </div>
          </div>

          {/* Optional Personalization Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="share-trip-name"
                className="text-xs font-semibold text-[#0D261C]"
              >
                {t("tripNameLabel")}
              </label>
              <input
                id="share-trip-name"
                type="text"
                maxLength={60}
                value={tripName}
                onChange={(e) => setTripName(e.target.value)}
                placeholder={t("tripNamePlaceholder")}
                className="rounded-xl border border-[#D4C4A8] bg-[#FFFDFC] px-3.5 py-2 text-xs sm:text-sm text-[#0D261C] placeholder:text-[#465C50]/65 focus:outline-none focus:border-[#0D261C]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="share-sender-name"
                className="text-xs font-semibold text-[#0D261C]"
              >
                {t("senderNameLabel")}
              </label>
              <input
                id="share-sender-name"
                type="text"
                maxLength={40}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={t("senderNamePlaceholder")}
                className="rounded-xl border border-[#D4C4A8] bg-[#FFFDFC] px-3.5 py-2 text-xs sm:text-sm text-[#0D261C] placeholder:text-[#465C50]/65 focus:outline-none focus:border-[#0D261C]"
              />
            </div>

            <div className="sm:col-span-2 flex flex-col gap-1">
              <label
                htmlFor="share-note"
                className="text-xs font-semibold text-[#0D261C]"
              >
                {t("noteLabel")}
              </label>
              <input
                id="share-note"
                type="text"
                maxLength={140}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t("notePlaceholder")}
                className="rounded-xl border border-[#D4C4A8] bg-[#FFFDFC] px-3.5 py-2 text-xs sm:text-sm text-[#0D261C] placeholder:text-[#465C50]/65 focus:outline-none focus:border-[#0D261C]"
              />
            </div>
          </div>

          {/* Direct Copyable Link Field */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="shareable-trip-url"
              className="text-xs font-semibold text-[#0D261C]"
            >
              {t("linkLabel")}
            </label>
            <div className="flex items-stretch gap-2">
              <input
                id="shareable-trip-url"
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 min-w-0 rounded-xl border border-[#D4C4A8] bg-[#F7F1E5]/60 px-3 py-2 text-xs text-[#465C50] font-mono truncate focus:outline-none focus:border-[#0D261C]"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedLink ? (
                  <CheckIcon className="w-3.5 h-3.5 text-[#4ADE80]" />
                ) : (
                  <CopyIcon className="w-3.5 h-3.5 text-[#E09F3E]" />
                )}
                <span>{copiedLink ? t("copiedLink") : t("copyLink")}</span>
              </button>
            </div>
          </div>

          {/* One-Tap Social & Messenger Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white px-4 py-2.5 text-xs sm:text-sm font-bold shadow-sm transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>{t("shareWhatsApp")}</span>
            </a>

            <a
              href={telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#229ED9] hover:bg-[#1C8BC0] text-white px-4 py-2.5 text-xs sm:text-sm font-bold shadow-sm transition-colors"
            >
              <TelegramIcon className="w-4 h-4" />
              <span>{t("shareTelegram")}</span>
            </a>

            <button
              type="button"
              onClick={handleCopySummary}
              className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#D4C4A8] hover:border-[#0D261C] bg-[#FFFDFC] text-[#0D261C] px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                canNativeShare ? "" : "sm:col-span-2"
              }`}
            >
              {copiedText ? (
                <CheckIcon className="w-3.5 h-3.5 text-[#16A34A]" />
              ) : (
                <CopyIcon className="w-3.5 h-3.5 text-[#A0762A]" />
              )}
              <span>{copiedText ? t("copiedText") : t("copyText")}</span>
            </button>

            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D4C4A8] hover:border-[#0D261C] bg-[#F7F1E5] text-[#0D261C] px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <ShareArrowIcon className="w-3.5 h-3.5 text-[#A0762A]" />
                <span>{t("shareNative")}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
