"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCatalog } from "@/context/CatalogContext";
import { ArrowRightIcon } from "@/components/ui/Icons";

export function TrustStripSection() {
  const t = useTranslations("trustStrip");
  const { packages, settings } = useCatalog();

  const stats = [
    { value: `${packages.length}+`, label: t("packagesLabel") },
    { value: settings.trustStats.supportLabel || "24/7", label: t("supportLabel") },
    { value: settings.trustStats.trustedTravelers || "500+", label: t("travelersLabel") },
  ];

  const highlights = [
    {
      id: "tailored",
      title: t("tailoredTitle"),
      description: t("tailoredDesc"),
      icon: (
        <svg
          className="w-5 h-5 text-[#E09F3E]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 21s-6.5-4.4-8.5-8.4C1.8 9.2 3.8 5.5 7.4 5.5c2 0 3.6 1.1 4.6 2.6 1-1.5 2.6-2.6 4.6-2.6 3.6 0 5.6 3.7 3.9 7.1C18.5 16.6 12 21 12 21Z" />
        </svg>
      ),
    },
    {
      id: "coordination",
      title: t("coordTitle"),
      description: t("coordDesc"),
      icon: (
        <svg
          className="w-5 h-5 text-[#E09F3E]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3l7 3v5c0 4.8-3 8.6-7 10-4-1.4-7-5.2-7-10V6l7-3Z" />
          <polyline points="9.2 12.2 11.2 14.2 15.2 10.2" />
        </svg>
      ),
    },
  ];

  return (
    <section
      id="home-next-section"
      aria-label={t("ariaLabel")}
      className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-8 pb-4 md:pt-10 md:pb-6"
    >
      <div className="w-full rounded-[28px] bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/12 shadow-[0_20px_50px_rgba(13,38,28,0.18)] p-3.5 sm:p-4 lg:p-4.5 flex flex-col xl:flex-row items-stretch xl:items-center gap-4 xl:gap-5">
        {/* Left: 3 Metric Tiles */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-[#15382A] border border-[#EFE6D5]/10 px-3.5 py-3.5 sm:px-5 sm:py-4 flex flex-col justify-center min-w-0 xl:min-w-[132px]"
            >
              <span className="font-display font-extrabold text-2xl sm:text-[30px] leading-none tracking-tight text-[#E09F3E] tabular-nums">
                {stat.value}
              </span>
              <span className="mt-2 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.12em] text-[#C8D3CD] leading-snug">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* Middle: 2 Trust & Coordination Highlights */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5 px-1 sm:px-2 py-1 items-center">
          {highlights.map((item) => (
            <div key={item.id} className="flex items-start sm:items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#15382A] border border-[#EFE6D5]/10 flex items-center justify-center shrink-0">
                {item.icon}
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-semibold text-sm sm:text-[15px] text-[#F7F1E5] leading-snug">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-[13px] text-[#C8D3CD] leading-snug mt-0.5 text-pretty">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Contact Us CTA Card */}
        <Link
          href="/contact"
          className="group rounded-2xl bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] px-6 py-4 xl:px-7 xl:py-5 flex items-center justify-between xl:justify-center gap-4 shrink-0 shadow-md transition-colors"
        >
          <span className="font-display font-bold text-sm sm:text-base tracking-tight whitespace-nowrap">
            {t("contactUs")}
          </span>
          <span className="w-9 h-9 rounded-full bg-[#F7F1E5] text-[#0D261C] flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 group-hover:translate-x-0.5">
            <ArrowRightIcon className="w-4 h-4" />
          </span>
        </Link>
      </div>
    </section>
  );
}
