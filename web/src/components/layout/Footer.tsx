import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  return (
    <footer className="w-full border-t-2 border-golden-bronze bg-evergreen text-brand-white py-6 mt-12">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <BrandLogo className="w-8 h-8 border border-golden-bronze/70" sizes="32px" />
          <span className="text-xs md:text-sm text-brand-white/80">
            Dinu Tours — Interactive Wireframe Prototype (Responsive Desktop &amp; Mobile)
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-xs md:text-sm text-brand-white/85">
          <Link href="/" className="hover:text-golden-bronze transition-colors">
            Home
          </Link>
          <Link href="/packages" className="hover:text-golden-bronze transition-colors">
            Packages
          </Link>
          <Link href="/build-your-trip" className="hover:text-golden-bronze transition-colors">
            Build a Trip
          </Link>
          <Link href="/rentals" className="hover:text-golden-bronze transition-colors">
            Rent a Ride
          </Link>
          <Link href="/fleet" className="hover:text-golden-bronze transition-colors">
            Our Fleet
          </Link>
        </div>
      </div>
    </footer>
  );
}
