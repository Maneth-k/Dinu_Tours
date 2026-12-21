"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { calculateRouteDistanceKm, DESTINATIONS } from "@/data/destinations";
import type { TravelPackage } from "@/data/packages";
import { ArrowRightIcon, CloseIcon } from "@/components/ui/Icons";

interface PackageCompareModalProps {
  packages: TravelPackage[];
  isOpen: boolean;
  formatPrice: (lkr: number) => string;
  onClose: () => void;
  onRemove: (pkgId: string) => void;
  onEnquire: (pkg: TravelPackage) => void;
}

export function PackageCompareModal({
  packages,
  isOpen,
  formatPrice,
  onClose,
  onRemove,
  onEnquire,
}: PackageCompareModalProps) {
  const t = useTranslations("packagesPage");

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen || packages.length === 0) return null;

  const stopLabels = (stopIds: string[]) =>
    stopIds
      .map((id) => DESTINATIONS.find((d) => d.id === id)?.name ?? id)
      .join(" → ");

  const rows: {
    key: string;
    label: string;
    render: (pkg: TravelPackage) => React.ReactNode;
  }[] = [
    {
      key: "price",
      label: t("compareFields.price"),
      render: (pkg) => (
        <span className="font-display text-lg font-extrabold text-[#0D261C] tabular-nums">
          {formatPrice(pkg.startingLkr)}
        </span>
      ),
    },
    {
      key: "duration",
      label: t("compareFields.duration"),
      render: (pkg) => (
        <span className="font-semibold text-[#0D261C] tabular-nums">
          {pkg.durationLabel}
        </span>
      ),
    },
    {
      key: "vibe",
      label: t("compareFields.vibe"),
      render: (pkg) => t(`vibeLabels.${pkg.vibe}`),
    },
    {
      key: "route",
      label: t("compareFields.route"),
      render: (pkg) => (
        <span className="text-xs leading-relaxed text-[#0D261C]">
          {stopLabels(pkg.stops)}
        </span>
      ),
    },
    {
      key: "distance",
      label: t("compareFields.distance"),
      render: (pkg) => (
        <span className="tabular-nums">
          {t("kmApprox", { km: calculateRouteDistanceKm(pkg.stops) })}
        </span>
      ),
    },
    {
      key: "vehicle",
      label: t("compareFields.vehicle"),
      render: (pkg) => pkg.vehicleLabel,
    },
    {
      key: "groupSize",
      label: t("compareFields.groupSize"),
      render: (pkg) => <span className="tabular-nums">{pkg.paxRange}</span>,
    },
    {
      key: "stay",
      label: t("compareFields.stay"),
      render: (pkg) => pkg.stayLabel,
    },
    {
      key: "guide",
      label: t("compareFields.guide"),
      render: (pkg) => pkg.guideLabel,
    },
    {
      key: "season",
      label: t("compareFields.season"),
      render: (pkg) => pkg.bestMonths,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D261C]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] rounded-[24px] bg-[#FFFDFC] border border-[#D4C4A8] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#D4C4A8]/70 flex items-start justify-between gap-4">
          <div>
            <h2
              id="compare-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-[#0D261C]"
            >
              {t("compareTitle")}
            </h2>
            <p className="text-xs sm:text-sm text-[#465C50] mt-0.5">
              {t("compareSubtitle")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("drawer.close")}
            className="w-9 h-9 rounded-full border border-[#D4C4A8] bg-[#F7F1E5]/60 hover:bg-[#EFE6D5] flex items-center justify-center text-[#0D261C] cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Comparison Table */}
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <table className="w-full min-w-[620px] border-collapse text-left">
            <thead>
              <tr>
                <th className="w-40 pb-4 pr-4 align-bottom text-xs font-semibold text-[#465C50]" />
                {packages.map((pkg) => (
                  <th
                    key={pkg.id}
                    className="pb-4 px-3 align-top"
                    style={{ width: `${Math.floor(78 / packages.length)}%` }}
                  >
                    <div className="relative rounded-2xl overflow-hidden border border-[#D4C4A8]/80 bg-[#0D261C]">
                      <div className="relative h-28 w-full">
                        <Image
                          src={pkg.image}
                          alt={pkg.imageAlt}
                          fill
                          sizes="260px"
                          className={`object-cover ${pkg.imageClass ?? "object-center"}`}
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#0D261C]/90 via-[#0D261C]/20 to-transparent"
                        />
                        <button
                          type="button"
                          onClick={() => onRemove(pkg.id)}
                          aria-label={`Remove ${pkg.title}`}
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#0D261C]/80 hover:bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/25 flex items-center justify-center cursor-pointer"
                        >
                          <CloseIcon className="w-3.5 h-3.5" />
                        </button>
                        <span className="absolute bottom-2.5 inset-x-3 font-display text-sm font-bold text-[#F7F1E5] leading-snug">
                          {pkg.title}
                        </span>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#D4C4A8]/55 text-xs sm:text-[13px]">
              {rows.map((row) => (
                <tr key={row.key} className="hover:bg-[#F7F1E5]/45 transition-colors">
                  <th
                    scope="row"
                    className="py-3 pr-4 font-semibold text-[#465C50] align-top"
                  >
                    {row.label}
                  </th>
                  {packages.map((pkg) => (
                    <td
                      key={`${row.key}-${pkg.id}`}
                      className="py-3 px-3 text-[#465C50] align-top"
                    >
                      {row.render(pkg)}
                    </td>
                  ))}
                </tr>
              ))}

              {/* Action Row */}
              <tr>
                <th scope="row" className="pt-4 pr-4 font-semibold text-[#465C50]">
                  {t("compareFields.actions")}
                </th>
                {packages.map((pkg) => (
                  <td key={`act-${pkg.id}`} className="pt-4 px-3">
                    <div className="flex flex-col gap-2">
                      <Link
                        href={`/build-your-trip?package=${pkg.id}`}
                        onClick={onClose}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0D261C] hover:bg-[#15382A] text-[#F7F1E5] px-3.5 py-2 text-xs font-semibold transition-colors"
                      >
                        <span>{t("customize")}</span>
                        <ArrowRightIcon className="w-3.5 h-3.5 text-[#E09F3E]" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onEnquire(pkg);
                        }}
                        className="inline-flex items-center justify-center rounded-full border border-[#D4C4A8] hover:border-[#0D261C] bg-[#FFFDFC] px-3.5 py-2 text-xs font-semibold text-[#0D261C] transition-colors cursor-pointer"
                      >
                        {t("enquire")}
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
