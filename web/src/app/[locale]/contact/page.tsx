import React from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing, SITE_URL, type AppLocale } from "@/i18n/routing";
import { ArrowRightIcon, TelegramIcon } from "@/components/ui/Icons";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({ locale: resolved, namespace: "metadata" });
  const prefix = resolved === "en" ? "" : `/${resolved}`;

  return {
    title: t("contactTitle"),
    description: t("contactDescription"),
    alternates: {
      canonical: `${SITE_URL}${prefix}/contact`,
      languages: {
        en: `${SITE_URL}/contact`,
        de: `${SITE_URL}/de/contact`,
        ru: `${SITE_URL}/ru/contact`,
        si: `${SITE_URL}/si/contact`,
        "x-default": `${SITE_URL}/contact`,
      },
    },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolved: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(resolved);
  const t = await getTranslations({ locale: resolved, namespace: "contactPage" });
  const isRussian = resolved === "ru";

  return (
    <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 md:px-6 py-16 md:py-24">
      <div className="rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/12 p-8 md:p-12 shadow-[0_20px_50px_rgba(13,38,28,0.16)] flex flex-col items-start gap-5">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#F7F1E5] text-[#0D261C] text-xs font-medium tracking-widest uppercase">
          <span className="w-2 h-2 rounded-full bg-[#D4A017]" />
          <span>{t("badge")}</span>
        </span>

        <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-[#F7F1E5]">
          {t("title")}
        </h1>

        <p className="text-sm sm:text-base text-[#C8D3CD] max-w-xl leading-relaxed">
          {t("desc")}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/build-your-trip"
            className="inline-flex items-center gap-3 pl-6 pr-2.5 py-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-sm font-semibold transition-colors"
          >
            <span>{t("buildTrip")}</span>
            <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
              <ArrowRightIcon className="w-4 h-4" />
            </span>
          </Link>

          {isRussian && (
            <a
              href="https://t.me/TrueWayLanka"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#229ED9] hover:bg-[#1C8BC0] text-white text-sm font-semibold transition-colors"
            >
              <TelegramIcon className="w-4 h-4" />
              <span>Telegram · @TrueWayLanka</span>
            </a>
          )}

          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#15382A] hover:bg-[#1D4837] border border-[#EFE6D5]/20 text-[#F7F1E5] text-sm font-semibold transition-colors"
          >
            {t("backHome")}
          </Link>
        </div>
      </div>
    </main>
  );
}
