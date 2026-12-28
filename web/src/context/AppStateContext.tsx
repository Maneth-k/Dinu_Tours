"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import type { CurrencyCode, LanguageCode } from "@/data/destinations";
import { formatMoney } from "@/data/destinations";
import { LOCALE_METADATA } from "@/i18n/routing";
import { CatalogProvider, useCatalog } from "@/context/CatalogContext";

export interface ConversionPayload {
  channel: "whatsapp" | "telegram" | "email";
  title: string;
  lines: { label: string; value: string }[];
  totalLabel?: string;
  messagePreview: string;
}

interface AppStateContextValue {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  formatPrice: (amountLkr: number) => string;
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  conversionModal: ConversionPayload | null;
  openConversionModal: (payload: ConversionPayload) => void;
  closeConversionModal: () => void;
  splashDone: boolean;
  markSplashDone: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

function AppStateInner({
  children,
  initialLocale = "en",
}: {
  children: React.ReactNode;
  initialLocale?: LanguageCode;
}) {
  const { settings } = useCatalog();
  const [userCurrency, setUserCurrency] = useState<CurrencyCode | null>(null);
  const [lang, setLang] = useState<LanguageCode>(initialLocale);
  const [conversionModal, setConversionModal] = useState<ConversionPayload | null>(null);
  const [splashDone, setSplashDone] = useState(false);

  const activeLocale: LanguageCode = initialLocale;
  const currency: CurrencyCode =
    userCurrency ?? LOCALE_METADATA[activeLocale].defaultCurrency;

  const setCurrency = useCallback((next: CurrencyCode) => {
    setUserCurrency(next);
  }, []);

  const openConversionModal = useCallback((payload: ConversionPayload) => {
    setConversionModal(payload);
  }, []);

  const closeConversionModal = useCallback(() => {
    setConversionModal(null);
  }, []);

  const markSplashDone = useCallback(() => {
    setSplashDone(true);
  }, []);

  const value: AppStateContextValue = {
    currency,
    setCurrency,
    formatPrice: (amountLkr: number) =>
      formatMoney(amountLkr, currency, activeLocale, settings.currencyRates),
    lang: activeLocale ?? lang,
    setLang,
    conversionModal,
    openConversionModal,
    closeConversionModal,
    splashDone,
    markSplashDone,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function AppStateProvider({
  children,
  initialLocale = "en",
}: {
  children: React.ReactNode;
  initialLocale?: LanguageCode;
}) {
  return (
    <CatalogProvider>
      <AppStateInner initialLocale={initialLocale}>{children}</AppStateInner>
    </CatalogProvider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used inside AppStateProvider");
  }
  return ctx;
}
