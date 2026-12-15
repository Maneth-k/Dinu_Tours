import React from "react";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";

export const metadata = {
  title: "Contact Us | TrueWay Lanka",
  description: "Reach our Colombo travel desk 24/7 for custom Sri Lanka itineraries, chauffeur-driven tours, and rentals.",
};

export default function ContactPage() {
  return (
    <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 md:px-6 py-16 md:py-24">
      <div className="rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/12 p-8 md:p-12 shadow-[0_20px_50px_rgba(13,38,28,0.16)] flex flex-col items-start gap-5">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#F7F1E5] text-[#0D261C] text-xs font-medium tracking-widest uppercase">
          <span className="w-2 h-2 rounded-full bg-[#D4A017]" />
          <span>24/7 Colombo Travel Desk</span>
        </span>

        <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-[#F7F1E5]">
          Contact TrueWay Lanka
        </h1>

        <p className="text-sm sm:text-base text-[#C8D3CD] max-w-xl leading-relaxed">
          Our dedicated Contact Us experience is currently being crafted. In the meantime, you can
          build a custom trip or reach our local team directly from the homepage.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/build-your-trip"
            className="inline-flex items-center gap-3 pl-6 pr-2.5 py-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-sm font-semibold transition-colors"
          >
            <span>Build Your Trip</span>
            <span className="w-8 h-8 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
              <ArrowRightIcon className="w-4 h-4" />
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#15382A] hover:bg-[#1D4837] border border-[#EFE6D5]/20 text-[#F7F1E5] text-sm font-semibold transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
