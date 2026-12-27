import React, { Suspense } from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, SITE_URL, type AppLocale } from "@/i18n/routing";
import { MapPageClient } from "@/components/map/MapPageClient";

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
    title: t("mapTitle"),
    description: t("mapDescription"),
    alternates: {
      canonical: `${SITE_URL}${prefix}/map`,
      languages: {
        en: `${SITE_URL}/map`,
        de: `${SITE_URL}/de/map`,
        ru: `${SITE_URL}/ru/map`,
        si: `${SITE_URL}/si/map`,
        "x-default": `${SITE_URL}/map`,
      },
    },
  };
}

export default async function MapPage({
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
    <main className="flex-1 w-full">
      <Suspense
        fallback={
          <div className="w-full max-w-[1340px] mx-auto px-4 md:px-6 py-10">
            <div className="h-[520px] rounded-[24px] border border-[#D4C4A8]/80 bg-[#0D261C]/10 animate-pulse" />
          </div>
        }
      >
        <MapPageClient />
      </Suspense>
    </main>
  );
}
