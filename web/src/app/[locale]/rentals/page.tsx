import React, { Suspense } from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, SITE_URL, type AppLocale } from "@/i18n/routing";
import { RentalsPageClient } from "@/components/rentals/RentalsPageClient";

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
    title: t("rentalsTitle"),
    description: t("rentalsDescription"),
    alternates: {
      canonical: `${SITE_URL}${prefix}/rentals`,
      languages: {
        en: `${SITE_URL}/rentals`,
        de: `${SITE_URL}/de/rentals`,
        ru: `${SITE_URL}/ru/rentals`,
        si: `${SITE_URL}/si/rentals`,
        "x-default": `${SITE_URL}/rentals`,
      },
    },
  };
}

export default async function RentalsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolved: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(resolved);

  return (
    <Suspense
      fallback={
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 py-8">
          <div className="h-[340px] rounded-[28px] bg-[#0D261C]/10 border border-[#D4C4A8]/70" />
        </main>
      }
    >
      <RentalsPageClient />
    </Suspense>
  );
}
