import React from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { TrustStripSection } from "@/components/home/TrustStripSection";
import { VibeSection } from "@/components/home/VibeSection";
import { HomeSections } from "@/components/home/HomeSections";

export default function HomePage() {
  return (
    <main className="flex-1 w-full">
      <HeroSection />
      <TrustStripSection />
      <VibeSection />
      <HomeSections />
    </main>
  );
}
