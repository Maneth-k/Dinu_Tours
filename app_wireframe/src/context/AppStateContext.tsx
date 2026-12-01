"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { CurrencyCode, LanguageCode } from "@/data/destinations";
import { formatMoney } from "@/data/destinations";

export type WireframeTheme = "wireframe" | "color-hint";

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
  themeMode: WireframeTheme;
  toggleThemeMode: () => void;
  conversionModal: ConversionPayload | null;
  openConversionModal: (payload: ConversionPayload) => void;
  closeConversionModal: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>("LKR");
  const [lang, setLang] = useState<LanguageCode>("en");
  const [themeMode, setThemeMode] = useState<WireframeTheme>("wireframe");
  const [conversionModal, setConversionModal] = useState<ConversionPayload | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === "color-hint") {
      root.setAttribute("data-theme", "color-hint");
    } else {
      root.removeAttribute("data-theme");
    }
  }, [themeMode]);

  const value: AppStateContextValue = {
    currency,
    setCurrency,
    formatPrice: (amountLkr: number) => formatMoney(amountLkr, currency),
    lang,
    setLang,
    themeMode,
    toggleThemeMode: () => setThemeMode((prev) => (prev === "wireframe" ? "color-hint" : "wireframe")),
    conversionModal,
    openConversionModal: (payload) => setConversionModal(payload),
    closeConversionModal: () => setConversionModal(null),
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
