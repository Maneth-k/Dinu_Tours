import React, { Suspense } from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, SITE_URL, type AppLocale } from "@/i18n/routing";
import { AdventurePageClient } from "@/components/adventure/AdventurePageClient";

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
    title: t("adventureTitle"),
    description: t("adventureDescription"),
    alternates: {
      canonical: `${SITE_URL}${prefix}/adventure`,
      languages: {
        en: `${SITE_URL}/adventure`,
        de: `${SITE_URL}/de/adventure`,
        ru: `${SITE_URL}/ru/adventure`,
        si: `${SITE_URL}/si/adventure`,
        "x-default": `${SITE_URL}/adventure`,
      },
    },
  };
}

export default async function AdventurePage({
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
          <div className="h-[420px] rounded-[28px] bg-[#0D261C]/10 border border-[#D4C4A8]/70" />
        </main>
      }
    >
      <AdventurePageClient />
    </Suspense>
  );
}
