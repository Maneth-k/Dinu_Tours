"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useAppState } from "@/context/AppStateContext";
import { useCatalog } from "@/context/CatalogContext";
import { CheckIcon, CloseIcon, TelegramIcon, WhatsAppIcon } from "@/components/ui/Icons";

export function WhatsAppFabAndModal() {
  const pathname = usePathname();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("modal");
  const { conversionModal, openConversionModal, closeConversionModal } = useAppState();
  const { settings } = useCatalog();
  const [copied, setCopied] = useState(false);

  const isRussian = locale === "ru";
  const isBuilderMobileBar = pathname === "/build-your-trip";

  const handleCopy = () => {
    if (!conversionModal) return;
    navigator.clipboard?.writeText(conversionModal.messagePreview).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const openFabInquiry = (channel: "whatsapp" | "telegram") => {
    openConversionModal({
      channel,
      title: channel === "telegram" ? t("fabTelegramTitle") : t("fabWhatsAppTitle"),
      lines: [
        { label: t("fabDeskLabel"), value: t("fabDeskValue") },
        { label: t("fabTypeLabel"), value: t("fabTypeValue") },
      ],
      messagePreview: t("fabMessage"),
    });
  };

  const buildExternalHref = () => {
    if (!conversionModal) return "#";
    const encoded = encodeURIComponent(conversionModal.messagePreview);
    if (conversionModal.channel === "telegram") {
      return `https://t.me/${settings.telegramHandle}?text=${encoded}`;
    }
    if (conversionModal.channel === "email") {
      return `mailto:${settings.email}?subject=${encodeURIComponent(
        conversionModal.title,
      )}&body=${encoded}`;
    }
    return `https://wa.me/${settings.whatsappNumber}?text=${encoded}`;
  };

  return (
    <>
      {/* Global Bottom-Right Floating Contact Buttons (Telegram + WhatsApp for RU) */}
      <div
        className={`${
          isBuilderMobileBar ? "hidden lg:flex" : "flex"
        } fixed bottom-5 right-5 z-40 flex-col items-center gap-2.5`}
      >
        {isRussian && (
          <button
            type="button"
            onClick={() => openFabInquiry("telegram")}
            aria-label="Telegram"
            className="w-13 h-13 rounded-full bg-[#229ED9] hover:bg-[#1C8BC0] text-white border border-white/25 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
          >
            <TelegramIcon className="w-6 h-6" />
          </button>
        )}

        <button
          type="button"
          onClick={() => openFabInquiry("whatsapp")}
          aria-label="WhatsApp"
          className="w-13 h-13 rounded-full bg-wf-whatsapp text-wf-on-whatsapp border border-wf-border flex items-center justify-center shadow-lg hover:opacity-90 transition-opacity cursor-pointer"
        >
          <WhatsAppIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Direct Conversion Payload Preview Modal */}
      {conversionModal && (
        <div
          className="fixed inset-0 z-50 bg-evergreen/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="conversion-modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#D4C4A8] bg-[#FFFDFC] p-5 md:p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-wf-border-subtle">
              <div className="flex flex-col gap-0.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A0762A]">
                  {t("eyebrow")}
                </span>
                <h2
                  id="conversion-modal-title"
                  className="font-display text-lg font-bold text-wf-ink"
                >
                  {conversionModal.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeConversionModal}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg border border-wf-border-subtle bg-wf-surface flex items-center justify-center text-wf-ink cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Structured Summary */}
            <div className="rounded-xl border border-wf-border-subtle bg-wf-surface p-3.5 flex flex-col gap-2">
              {conversionModal.lines.map((line) => (
                <div key={line.label} className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-wf-muted">{line.label}</span>
                  <span className="font-medium text-wf-ink text-right tabular-nums">
                    {line.value}
                  </span>
                </div>
              ))}
              {conversionModal.totalLabel && (
                <div className="pt-2 mt-1 border-t border-wf-border-subtle flex items-center justify-between text-sm">
                  <span className="font-semibold text-wf-ink">{t("estimatedTotal")}</span>
                  <span className="font-display font-bold text-base text-wf-ink tabular-nums">
                    {conversionModal.totalLabel}
                  </span>
                </div>
              )}
            </div>

            {/* Pre-filled Message Box */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-wf-muted">
                {conversionModal.channel === "telegram"
                  ? t("telegramPayload")
                  : conversionModal.channel === "whatsapp"
                    ? t("whatsappPayload")
                    : t("emailPayload")}
              </span>
              <pre className="rounded-xl border border-dashed border-wf-border bg-wf-surface p-3 text-xs text-wf-ink whitespace-pre-wrap font-sans leading-relaxed">
                {conversionModal.messagePreview}
              </pre>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C4A8] bg-white px-4 py-2 text-xs font-semibold text-[#0D261C] hover:border-[#0D261C] transition-colors cursor-pointer"
              >
                {copied && <CheckIcon className="w-3.5 h-3.5 text-[#16A34A]" />}
                <span>{copied ? t("copiedBtn") : t("copyBtn")}</span>
              </button>

              <a
                href={buildExternalHref()}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold text-white shadow-md transition-opacity hover:opacity-90 ${
                  conversionModal.channel === "telegram"
                    ? "bg-[#229ED9]"
                    : conversionModal.channel === "whatsapp"
                      ? "bg-[#16A34A]"
                      : "bg-[#0D261C]"
                }`}
              >
                {conversionModal.channel === "telegram" && <TelegramIcon className="w-4 h-4" />}
                {conversionModal.channel === "whatsapp" && <WhatsAppIcon className="w-4 h-4" />}
                <span>
                  {conversionModal.channel === "telegram"
                    ? t("openTelegram")
                    : conversionModal.channel === "whatsapp"
                      ? t("openWhatsApp")
                      : t("openEmail")}
                </span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
