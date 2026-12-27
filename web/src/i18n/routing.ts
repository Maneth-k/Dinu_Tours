import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "de", "ru", "si"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  // SEO-safe: never auto-redirect visitors or Googlebot; use the client suggestion banner instead.
  localeDetection: false,
});

export type AppLocale = (typeof routing.locales)[number];

export const SITE_URL = "https://dinu-tours.vercel.app";

export const LOCALE_METADATA: Record<
  AppLocale,
  { nativeName: string; shortCode: string; ogLocale: string; defaultCurrency: "USD" | "EUR" | "LKR" }
> = {
  en: { nativeName: "English", shortCode: "EN", ogLocale: "en_US", defaultCurrency: "USD" },
  de: { nativeName: "Deutsch", shortCode: "DE", ogLocale: "de_DE", defaultCurrency: "EUR" },
  ru: { nativeName: "Русский", shortCode: "RU", ogLocale: "ru_RU", defaultCurrency: "USD" },
  si: { nativeName: "සිංහල", shortCode: "SI", ogLocale: "si_LK", defaultCurrency: "LKR" },
};
