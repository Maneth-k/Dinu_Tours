"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { useAppState } from "@/context/AppStateContext";
import { CheckIcon, CloseIcon, WhatsAppIcon } from "@/components/ui/Icons";

export function WhatsAppFabAndModal() {
  const pathname = usePathname();
  const { conversionModal, openConversionModal, closeConversionModal } = useAppState();
  const [copied, setCopied] = useState(false);

  const isBuilderMobileBar = pathname === "/build-your-trip";

  const handleCopy = () => {
    if (!conversionModal) return;
    navigator.clipboard?.writeText(conversionModal.messagePreview).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      {/* Global Bottom-Right Floating WhatsApp Button */}
      <button
        type="button"
        onClick={() =>
          openConversionModal({
            channel: "whatsapp",
            title: "Quick WhatsApp Inquiry Preview",
            lines: [
              { label: "Destination Desk", value: "Colombo Operations (+94 77 123 4567)" },
              { label: "Inquiry Type", value: "General Trip / Vehicle Availability" },
            ],
            messagePreview:
              "Hi Ceylon Trails! I'm exploring your Sri Lanka travel packages and self-drive rentals and would like to speak with an advisor.",
          })
        }
        aria-label="Chat on WhatsApp"
        className={`${
          isBuilderMobileBar ? "hidden lg:flex" : "flex"
        } fixed bottom-5 right-5 z-40 w-13 h-13 rounded-full bg-wf-whatsapp text-wf-on-whatsapp border border-wf-border items-center justify-center shadow-md hover:opacity-90 transition-opacity`}
      >
        <WhatsAppIcon className="w-6 h-6" />
      </button>

      {/* Wireframe Conversion Payload Preview Modal */}
      {conversionModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="conversion-modal-title"
        >
          <div className="w-full max-w-lg rounded-xl border border-wf-border bg-wf-bg p-5 md:p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-wf-border-subtle">
              <div className="flex flex-col gap-0.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-wf-muted">
                  Wireframe Conversion Preview • No Payment Friction
                </span>
                <h2 id="conversion-modal-title" className="font-display text-lg font-semibold text-wf-ink">
                  {conversionModal.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeConversionModal}
                aria-label="Close preview modal"
                className="w-8 h-8 rounded-lg border border-wf-border-subtle bg-wf-surface flex items-center justify-center text-wf-ink"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Structured Summary */}
            <div className="rounded-lg border border-wf-border-subtle bg-wf-surface p-3.5 flex flex-col gap-2">
              {conversionModal.lines.map((line) => (
                <div key={line.label} className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-wf-muted">{line.label}</span>
                  <span className="font-medium text-wf-ink text-right tabular-nums">{line.value}</span>
                </div>
              ))}
              {conversionModal.totalLabel && (
                <div className="pt-2 mt-1 border-t border-wf-border-subtle flex items-center justify-between text-sm">
                  <span className="font-semibold text-wf-ink">Estimated Total</span>
                  <span className="font-display font-bold text-base text-wf-ink tabular-nums">
                    {conversionModal.totalLabel}
                  </span>
                </div>
              )}
            </div>

            {/* Pre-filled Message Box */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-wf-muted">
                {conversionModal.channel === "whatsapp"
                  ? "Pre-filled WhatsApp Message Payload:"
                  : "Email Quote Request Payload:"}
              </span>
              <pre className="rounded-lg border border-dashed border-wf-border bg-wf-surface p-3 text-xs text-wf-ink whitespace-pre-wrap font-sans leading-relaxed">
                {conversionModal.messagePreview}
              </pre>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-wf-border-subtle bg-wf-surface px-3.5 py-2 text-sm font-medium text-wf-ink hover:border-wf-ink"
              >
                {copied ? <CheckIcon className="w-4 h-4" /> : null}
                {copied ? "Copied Payload" : "Copy Text"}
              </button>
              <button
                type="button"
                onClick={closeConversionModal}
                className="inline-flex items-center gap-1.5 rounded-lg bg-wf-whatsapp text-wf-on-whatsapp px-4 py-2 text-sm font-medium hover:opacity-90"
              >
                {conversionModal.channel === "whatsapp" ? <WhatsAppIcon className="w-4 h-4" /> : null}
                Done (Simulated Send)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
