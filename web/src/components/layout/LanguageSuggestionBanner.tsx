"use client";

import React, { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useAppState } from "@/context/AppStateContext";
import { CloseIcon, GlobeIcon } from "@/components/ui/Icons";

const STORAGE_KEY = "trueway_lang_banner_dismissed";

export function LanguageSuggestionBanner() {
  const currentLocale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("suggestionBanner");
  const { splashDone } = useAppState();
  const [suggestedLocale, setSuggestedLocale] = useState<AppLocale | null>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") return;
      const preferred = (navigator.languages ?? [navigator.language])
        .map((l) => l.toLowerCase().slice(0, 2));

      let match: AppLocale | null = null;
      for (const code of preferred) {
        if (code === "de" || code === "ru" || code === "si" || code === "en") {
          match = code;
          break;
        }
      }

      if (match && match !== currentLocale) {
        // Defer state update cleanly after mount check
        window.requestAnimationFrame(() => setSuggestedLocale(match));
      }
    } catch {
      // Ignore storage access errors in private browsing contexts
    }
  }, [currentLocale]);

  const isHome = pathname === "/";
  if (!suggestedLocale || (isHome && !splashDone)) return null;

  const message =
    suggestedLocale === "de"
      ? t("deMessage")
      : suggestedLocale === "ru"
        ? t("ruMessage")
        : suggestedLocale === "si"
          ? t("siMessage")
          : t("enMessage");

  const actionLabel =
    suggestedLocale === "de"
      ? t("deAction")
      : suggestedLocale === "ru"
        ? t("ruAction")
        : suggestedLocale === "si"
          ? t("siAction")
          : t("enAction");

  const dismiss = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
    setSuggestedLocale(null);
  };

  const acceptSuggestion = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
    const query = typeof window !== "undefined" ? window.location.search : "";
    router.replace(`${pathname}${query}`, { locale: suggestedLocale });
    setSuggestedLocale(null);
  };

  return (
    <div
      role="region"
      aria-label={message}
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-2rem)] sm:max-w-lg"
    >
      <div className="rounded-full bg-[#0D261C]/95 backdrop-blur-md text-[#F7F1E5] border border-[#D4A017]/60 shadow-[0_18px_45px_rgba(13,38,28,0.38)] pl-4 pr-2 py-2 flex items-center gap-3">
        <GlobeIcon className="w-4 h-4 text-[#E09F3E] shrink-0" />
        <span className="text-xs font-medium text-[#EFE6D5] truncate">{message}</span>
        <button
          type="button"
          onClick={acceptSuggestion}
          className="px-3.5 py-1.5 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {actionLabel}
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t("dismiss")}
          className="w-7 h-7 rounded-full hover:bg-[#15382A] text-[#C8D3CD] hover:text-[#F7F1E5] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
        >
          <CloseIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
