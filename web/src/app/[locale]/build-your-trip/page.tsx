import React, { Suspense } from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, SITE_URL, type AppLocale } from "@/i18n/routing";
import { decodeSharedTrip, formatSharedTripSummaryLine } from "@/lib/tripShare";
import { TripBuilderClient } from "@/components/builder/TripBuilderClient";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({ locale: resolved, namespace: "metadata" });
  const prefix = resolved === "en" ? "" : `/${resolved}`;

  const query = await searchParams;
  const rawTrip = typeof query.trip === "string" ? query.trip : undefined;
  const shared = decodeSharedTrip(rawTrip);

  if (shared) {
    const summary = formatSharedTripSummaryLine(shared, resolved);
    const tripName =
      shared.tn ||
      (shared.by ? `${shared.by} · Sri Lanka` : summary.routeText);
    const title = t("sharedTripTitle", { tripName });
    const description = t("sharedTripDescription", {
      route: summary.routeText,
      nights: summary.nights,
      vehicle: summary.vehicleName,
      total: summary.totalFormatted,
      perPerson: summary.perPersonFormatted,
    });

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        siteName: "TrueWay Lanka",
        type: "website",
        images: [
          {
            url: `${SITE_URL}/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg`,
            width: 1200,
            height: 630,
            alt: tripName,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
      },
    };
  }

  return {
    title: t("builderTitle"),
    description: t("builderDescription"),
    alternates: {
      canonical: `${SITE_URL}${prefix}/build-your-trip`,
      languages: {
        en: `${SITE_URL}/build-your-trip`,
        de: `${SITE_URL}/de/build-your-trip`,
        ru: `${SITE_URL}/ru/build-your-trip`,
        si: `${SITE_URL}/si/build-your-trip`,
        "x-default": `${SITE_URL}/build-your-trip`,
      },
    },
  };
}

export default async function BuildYourTripPage({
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
      <TripBuilderClient />
    </Suspense>
  );
}
