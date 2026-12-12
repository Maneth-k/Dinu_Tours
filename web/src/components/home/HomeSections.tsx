"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAppState } from "@/context/AppStateContext";
import { DESTINATIONS } from "@/data/destinations";
import { PACKAGES, VIBES } from "@/data/packages";
import {
  ArrowRightIcon,
  CarIcon,
  CheckIcon,
  ImagePlaceholderIcon,
  ScooterIcon,
  SlidersIcon,
  StarIcon,
  TukTukIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

const REVIEWS = [
  {
    quote:
      "Booked a 4-day KDH van loop through Kandy and Ella. Transparent LKR pricing and our driver knew every scenic stop.",
    author: "Kasun Perera",
    meta: "Google • 2w ago",
  },
  {
    quote:
      "Rented two Honda Dio scooters in Mirissa for 5 days. Quick WhatsApp confirmation, clean helmets, zero hassle.",
    author: "Elena Rostova",
    meta: "Google • 1m ago",
  },
  {
    quote:
      "Loved the option to arrange our own hotel while keeping the curated car and driver. Super clear quote breakdown.",
    author: "Dilshan Fernando",
    meta: "Google • 1m ago",
  },
];

export function HomeSections() {
  const { formatPrice } = useAppState();
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactReply, setContactReply] = useState("");
  const [contactMessage, setContactMessage] = useState("");

  const featuredPackages = PACKAGES.filter((p) => p.featured);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
  };

  return (
    <>
      {/* 2. Vibe Selector Strip: "Start with a Vibe" */}
      <section
        id="home-next-section"
        className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 border-t border-wf-border-subtle"
      >
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-wf-ink">
              Start with a Vibe
            </h2>
            <p className="text-sm md:text-base text-wf-muted mt-1">
              Pick a travel mood to browse curated routes, stays, and vehicle options.
            </p>
          </div>
          <Link
            href="/packages"
            className="text-xs md:text-sm font-medium text-wf-ink underline underline-offset-4 hover:text-wf-muted"
          >
            View all packages →
          </Link>
        </div>

        {/* Desktop 4-col grid / Mobile horizontal snap scroll */}
        <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 md:pb-0">
          {VIBES.map((vibe) => (
            <Link
              key={vibe.id}
              href={`/packages?vibe=${vibe.id}`}
              className="min-w-[210px] md:min-w-0 shrink-0 snap-start group rounded-xl border border-wf-border-subtle bg-wf-surface p-4 md:p-5 flex flex-col justify-between gap-4 hover:border-wf-ink transition-colors"
            >
              <div className="w-full h-20 rounded-lg border border-dashed border-wf-border wireframe-box flex items-center justify-center text-wf-muted">
                <ImagePlaceholderIcon className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-col">
                  <span className="font-display text-base md:text-lg font-semibold text-wf-ink">
                    {vibe.title}
                  </span>
                  <span className="text-xs text-wf-muted">{vibe.subtitle}</span>
                </div>
                <ArrowRightIcon className="w-4 h-4 text-wf-muted group-hover:text-wf-ink shrink-0" />
              </div>
            </Link>
          ))}
        </div>

        {/* Popular Destinations Quick Filter Strip */}
        <div className="mt-6 rounded-xl border border-dashed border-wf-border bg-wf-surface p-4 md:p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-wf-ink">Popular Sri Lanka Destinations</span>
            <span className="text-xs text-wf-muted">Click a destination to filter packages</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {DESTINATIONS.filter((d) => d.id !== "colombo").map((dest) => (
              <Link
                key={dest.id}
                href={`/packages?stop=${dest.id}`}
                className="rounded-full border border-wf-border-subtle bg-wf-bg px-3 py-1 text-xs font-medium text-wf-ink hover:border-wf-ink transition-colors"
              >
                {dest.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Curated Packages */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 border-t border-wf-border-subtle">
        <div className="flex flex-col gap-1 mb-6">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-wf-ink">
            Featured Curated Packages
          </h2>
          <p className="text-sm md:text-base text-wf-muted">
            Pre-built routes you can tweak—swap hotels, vehicles, or add-ons anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {featuredPackages.map((pkg) => (
            <article
              key={pkg.id}
              className="rounded-xl border border-wf-border-subtle bg-wf-surface overflow-hidden flex flex-col h-full"
            >
              <div className="relative aspect-video wireframe-box border-b border-dashed border-wf-border flex flex-col items-center justify-center gap-1 text-wf-muted">
                <ImagePlaceholderIcon className="w-7 h-7" />
                <span className="text-xs">16:9 Image Placeholder</span>
                <span className="absolute top-3 left-3 rounded-full border border-wf-border-subtle bg-wf-bg px-3 py-1 text-xs font-medium text-wf-ink">
                  {pkg.durationLabel}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-3">
                  <h3 className="font-display text-lg md:text-xl font-semibold text-wf-ink">
                    {pkg.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-wf-muted">
                    <span className="inline-flex items-center gap-1">
                      <CarIcon className="w-3.5 h-3.5 text-wf-ink" />
                      {pkg.vehicleLabel}
                    </span>
                    <span>• {pkg.stayLabel}</span>
                    <span>• {pkg.guideLabel}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-wf-border-subtle flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="text-xs text-wf-muted">Starting from</span>
                    <span className="font-display text-lg font-semibold text-wf-ink tabular-nums">
                      {formatPrice(pkg.startingLkr)}
                    </span>
                  </div>
                  <Link
                    href={`/build-your-trip?package=${pkg.id}`}
                    className="rounded-lg bg-wf-accent text-wf-on-accent text-sm font-medium px-4 py-2 hover:opacity-90 transition-opacity"
                  >
                    Customize This
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Centered Secondary CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 rounded-lg border border-wf-border bg-wf-bg text-wf-ink text-sm font-medium px-5 py-2.5 hover:border-wf-ink transition-colors"
          >
            Browse All Packages
          </Link>
          <Link
            href="/build-your-trip"
            className="inline-flex items-center gap-2 rounded-lg border-2 border-wf-ink bg-wf-bg text-wf-ink text-sm font-medium px-5 py-2.5 hover:bg-wf-surface transition-colors"
          >
            <SlidersIcon className="w-4 h-4" />
            Build from Scratch
          </Link>
        </div>
      </section>

      {/* 4. Full-Width "Rent a Ride" Banner */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 border-t border-wf-border-subtle">
        <div className="rounded-xl border border-wf-border-subtle bg-wf-surface p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 flex flex-col items-start gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-golden-bronze/60 bg-brand-white-2 px-3 py-1 text-xs font-medium text-golden-earth">
              <span className="w-2 h-2 rounded-full bg-golden-earth" />
              Self-Drive Vehicle Rentals
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-wf-ink text-balance">
              Rent a Ride — Self-Drive Scooters &amp; Tuk-Tuks
            </h2>
            <p className="text-sm md:text-base text-wf-muted max-w-prose text-pretty">
              Skip the guesswork. Check live date availability for Honda Dio scooters and Bajaj RE tuk-tuks with 2 helmets, local insurance, and island-wide pickup.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/rentals"
                className="inline-flex items-center gap-2 rounded-lg bg-wf-accent text-wf-on-accent text-sm font-medium px-5 py-2.5 hover:opacity-90 transition-opacity"
              >
                Check Live Availability
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                href="/fleet?vehicle=scooter"
                className="inline-flex items-center gap-2 rounded-lg border border-wf-border bg-wf-bg text-wf-ink text-sm font-medium px-4 py-2.5 hover:border-wf-ink transition-colors"
              >
                Inspect 3D Fleet
              </Link>
              <span className="inline-flex items-center rounded-full border border-wf-ok-border bg-wf-ok-bg text-wf-ok-text px-3 py-1 text-xs font-medium">
                12 Scooters &amp; 8 Tuk-Tuks Available
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-44 rounded-xl border border-dashed border-wf-border wireframe-box flex flex-col items-center justify-center gap-2 p-6 text-center">
              <div className="flex items-center gap-4 text-wf-ink">
                <ScooterIcon className="w-9 h-9" />
                <TukTukIcon className="w-9 h-9" />
              </div>
              <span className="text-sm font-medium text-wf-ink">
                Scooter &amp; Tuk-Tuk Visual Placeholder
              </span>
              <span className="text-xs text-wf-muted">
                Honda Dio 110cc • Bajaj RE Tuk-Tuk
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Trust & How It Works Bar */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 border-t border-wf-border-subtle">
        <h2 className="font-display text-2xl md:text-3xl font-semibold text-wf-ink mb-6">
          How It Works
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          <div className="rounded-xl border border-wf-border-subtle bg-wf-surface p-5 flex flex-col gap-3">
            <div className="w-9 h-9 rounded-lg bg-evergreen text-golden-bronze flex items-center justify-center">
              <SlidersIcon className="w-4 h-4" />
            </div>
            <h3 className="font-display text-lg font-semibold text-wf-ink">
              1. Customize &amp; See Instant Price
            </h3>
            <p className="text-sm text-wf-muted">
              Pick your stops, vehicle, and stay tier with live LKR, USD, or EUR totals.
            </p>
          </div>

          <div className="rounded-xl border border-wf-border-subtle bg-wf-surface p-5 flex flex-col gap-3">
            <div className="w-9 h-9 rounded-lg bg-wf-whatsapp text-wf-on-whatsapp flex items-center justify-center">
              <WhatsAppIcon className="w-4 h-4" />
            </div>
            <h3 className="font-display text-lg font-semibold text-wf-ink">
              2. Send via WhatsApp
            </h3>
            <p className="text-sm text-wf-muted">
              No credit card forms—send your quote or rental dates directly to our local team.
            </p>
          </div>

          <div className="rounded-xl border border-wf-border-subtle bg-wf-surface p-5 flex flex-col gap-3">
            <div className="w-9 h-9 rounded-lg bg-golden-earth text-brand-white-2 flex items-center justify-center">
              <CheckIcon className="w-4 h-4" />
            </div>
            <h3 className="font-display text-lg font-semibold text-wf-ink">
              3. We Confirm &amp; You Ride
            </h3>
            <p className="text-sm text-wf-muted">
              We lock in hotel and vehicle availability and meet you at pickup.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Traveler Reviews (Wireframe Placeholder) */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 border-t border-wf-border-subtle">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-wf-ink">
              Traveler Reviews
            </h2>
            <p className="text-sm text-wf-muted mt-1">
              Verified traveler feedback from Google Reviews.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-golden-bronze/50 bg-wf-surface px-3 py-1 text-xs">
            <StarIcon className="w-4 h-4 text-golden-bronze" />
            <span className="font-semibold text-wf-ink tabular-nums">4.9</span>
            <span className="text-wf-muted tabular-nums">(128 Google Reviews)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {REVIEWS.map((review) => (
            <article
              key={review.author}
              className="rounded-xl border border-wf-border-subtle bg-wf-surface p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-0.5 text-golden-bronze" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <StarIcon key={idx} className="w-3.5 h-3.5" />
                  ))}
                </div>
                <p className="text-sm text-wf-ink leading-relaxed">&ldquo;{review.quote}&rdquo;</p>
              </div>
              <div className="pt-3 border-t border-wf-border-subtle flex items-center justify-between text-xs">
                <span className="font-medium text-wf-ink">{review.author}</span>
                <span className="text-wf-muted">{review.meta}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 7. Contact Us */}
      <section className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-10 border-t border-wf-border-subtle">
        <div className="rounded-xl border border-wf-border-subtle bg-wf-surface p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 flex flex-col gap-3">
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-wf-ink">
              Contact Us
            </h2>
            <p className="text-sm md:text-base text-wf-muted">
              Questions about custom routes, group vans, or scooter pickups? Reach our Colombo desk directly.
            </p>
            <div className="flex flex-col gap-1.5 pt-1 text-xs md:text-sm text-wf-ink">
              <span>• 42 Galle Road, Colombo 03, Sri Lanka</span>
              <span className="tabular-nums">• +94 77 123 4567</span>
              <span>• hello@ceylontrails.lk</span>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="contact-name" className="text-xs font-medium text-wf-muted">
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={contactName}
                onChange={(e) => {
                  setContactName(e.target.value);
                  setContactSubmitted(false);
                }}
                placeholder="Nimal Silva"
                className="rounded-lg border border-wf-border-subtle bg-wf-bg px-3 py-2 text-sm text-wf-ink focus:outline-none focus:border-wf-accent"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="contact-reply" className="text-xs font-medium text-wf-muted">
                WhatsApp or Email
              </label>
              <input
                id="contact-reply"
                type="text"
                required
                value={contactReply}
                onChange={(e) => {
                  setContactReply(e.target.value);
                  setContactSubmitted(false);
                }}
                placeholder="+94 77 ... or email"
                className="rounded-lg border border-wf-border-subtle bg-wf-bg px-3 py-2 text-sm text-wf-ink focus:outline-none focus:border-wf-accent"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-1">
              <label htmlFor="contact-msg" className="text-xs font-medium text-wf-muted">
                Message
              </label>
              <textarea
                id="contact-msg"
                rows={2}
                required
                value={contactMessage}
                onChange={(e) => {
                  setContactMessage(e.target.value);
                  setContactSubmitted(false);
                }}
                placeholder="Tell us your dates or questions..."
                className="rounded-lg border border-wf-border-subtle bg-wf-bg px-3 py-2 text-sm text-wf-ink focus:outline-none focus:border-wf-accent"
              />
            </div>

            <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3">
              {contactSubmitted ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-wf-ok-text">
                  <CheckIcon className="w-4 h-4" />
                  Message sent! Our Colombo desk will reply shortly.
                </span>
              ) : (
                <span className="text-xs text-wf-muted">Replies typically within 15 minutes</span>
              )}
              <button
                type="submit"
                className="rounded-lg bg-wf-accent text-wf-on-accent text-sm font-medium px-5 py-2 hover:opacity-90 transition-opacity"
              >
                Send Message
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
