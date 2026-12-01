import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full border-t border-wf-border-subtle bg-wf-surface py-6 mt-12">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 flex flex-wrap items-center justify-between gap-4">
        <span className="text-xs md:text-sm text-wf-muted">
          Ceylon Trails — Interactive Wireframe Prototype (Responsive Desktop &amp; Mobile)
        </span>
        <div className="flex flex-wrap items-center gap-5 text-xs md:text-sm text-wf-muted">
          <Link href="/" className="hover:text-wf-ink transition-colors">
            Home
          </Link>
          <Link href="/packages" className="hover:text-wf-ink transition-colors">
            Packages
          </Link>
          <Link href="/build-your-trip" className="hover:text-wf-ink transition-colors">
            Build a Trip
          </Link>
          <Link href="/rentals" className="hover:text-wf-ink transition-colors">
            Rent a Ride
          </Link>
          <Link href="/fleet" className="hover:text-wf-ink transition-colors">
            Our Fleet
          </Link>
        </div>
      </div>
    </footer>
  );
}
