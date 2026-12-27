import React from "react";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { HeroSection } from "@/components/home/HeroSection";
import { TrustStripSection } from "@/components/home/TrustStripSection";
import { VibeSection } from "@/components/home/VibeSection";
import { CustomTripSpotlight } from "@/components/home/CustomTripSpotlight";
import { FeaturedPackagesSection } from "@/components/home/FeaturedPackagesSection";
import { HomeSections } from "@/components/home/HomeSections";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (hasLocale(routing.locales, locale)) {
    setRequestLocale(locale);
  }

  return (
    <main className="flex-1 w-full">
      <HeroSection />
      <TrustStripSection />
      <VibeSection />
      <CustomTripSpotlight />
      <FeaturedPackagesSection />
      <HomeSections />
    </main>
  );
}
