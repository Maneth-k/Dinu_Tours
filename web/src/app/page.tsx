import React from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { HomeSections } from "@/components/home/HomeSections";

export default function HomePage() {
  return (
    <main className="flex-1 w-full">
      <HeroSection />
      <HomeSections />
    </main>
  );
}
