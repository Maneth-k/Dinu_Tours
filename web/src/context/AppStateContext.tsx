"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import type { CurrencyCode, LanguageCode } from "@/data/destinations";
import { formatMoney } from "@/data/destinations";

export interface ConversionPayload {
  channel: "whatsapp" | "email";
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

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>("LKR");
  const [lang, setLang] = useState<LanguageCode>("en");
  const [conversionModal, setConversionModal] = useState<ConversionPayload | null>(null);
  const [splashDone, setSplashDone] = useState(false);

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
    formatPrice: (amountLkr: number) => formatMoney(amountLkr, currency),
    lang,
    setLang,
    conversionModal,
    openConversionModal,
    closeConversionModal,
    splashDone,
    markSplashDone,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used inside AppStateProvider");
  }
  return ctx;
}
