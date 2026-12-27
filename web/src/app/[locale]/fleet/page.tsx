import React, { Suspense } from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, SITE_URL, type AppLocale } from "@/i18n/routing";
import { FleetPageClient } from "@/components/fleet/FleetPageClient";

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
    title: t("fleetTitle"),
    description: t("fleetDescription"),
    alternates: {
      canonical: `${SITE_URL}${prefix}/fleet`,
      languages: {
        en: `${SITE_URL}/fleet`,
        de: `${SITE_URL}/de/fleet`,
        ru: `${SITE_URL}/ru/fleet`,
        si: `${SITE_URL}/si/fleet`,
        "x-default": `${SITE_URL}/fleet`,
      },
    },
  };
}

export default async function FleetPage({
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
      <FleetPageClient />
    </Suspense>
  );
}
