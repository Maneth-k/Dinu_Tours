import React from "react";
import type { FleetCategoryId } from "@/data/destinations";

interface FleetSvgProps {
  category: FleetCategoryId;
  rotationDeg?: number;
}

export function FleetSvg({ category, rotationDeg = 0 }: FleetSvgProps) {
  // Subtle perspective skew/scale based on drag angle so 360 drag gives immediate wireframe feedback
  const rad = (rotationDeg * Math.PI) / 180;
  const scaleX = 0.72 + 0.28 * Math.abs(Math.cos(rad));
  const flip = Math.cos(rad) < 0 ? -1 : 1;

  const transformStyle: React.CSSProperties = {
    transform: `scaleX(${(scaleX * flip).toFixed(3)})`,
    transition: "transform 75ms ease-out",
  };

  if (category === "scooter") {
    return (
      <svg viewBox="0 0 420 200" className="w-full max-w-[380px] h-44" style={transformStyle} fill="none" aria-hidden="true">
        <ellipse cx="210" cy="174" rx="145" ry="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 4" />
        {/* Frame & Seat */}
        <path d="M115 110 L165 92 L245 92 L270 135 L190 142 L145 140 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
        <path d="M150 92 C175 82 215 82 238 92" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        {/* Steering column & handlebar */}
        <path d="M250 132 L275 56 L295 52" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        <circle cx="282" cy="70" r="9" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
        {/* Wheels */}
        <circle cx="122" cy="148" r="24" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
        <circle cx="122" cy="148" r="9" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        <circle cx="294" cy="148" r="24" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
        <circle cx="294" cy="148" r="9" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
      </svg>
    );
  }

  if (category === "tuk") {
    return (
      <svg viewBox="0 0 440 210" className="w-full max-w-[400px] h-44" style={transformStyle} fill="none" aria-hidden="true">
        <ellipse cx="220" cy="182" rx="165" ry="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 4" />
        {/* Canopy & Body */}
        <path d="M100 146 L100 76 C100 54 118 42 146 42 L265 42 L308 86 L328 118 L328 152 L100 152 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
        {/* Windshield & Cabin Divider */}
        <path d="M255 46 L294 86 L255 86 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
        <rect x="118" y="64" width="110" height="44" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="238" y1="42" x2="238" y2="152" stroke="#94A3B8" strokeWidth="2" />
        {/* Wheels */}
        <circle cx="136" cy="158" r="22" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
        <circle cx="136" cy="158" r="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        <circle cx="308" cy="158" r="22" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
        <circle cx="308" cy="158" r="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
      </svg>
    );
  }

  if (category === "car") {
    return (
      <svg viewBox="0 0 540 210" className="w-full max-w-[490px] h-44" style={transformStyle} fill="none" aria-hidden="true">
        <ellipse cx="270" cy="182" rx="220" ry="13" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 4" />
        {/* Sedan Silhouette */}
        <path d="M72 146 L84 108 L154 102 L202 64 L344 64 L402 104 L468 114 L476 146 L476 156 L72 156 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
        {/* Windows */}
        <path d="M174 102 L210 74 L274 74 L274 102 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
        <path d="M286 74 L338 74 L384 102 L286 102 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
        {/* Wheels */}
        <circle cx="152" cy="158" r="25" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
        <circle cx="152" cy="158" r="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        <circle cx="394" cy="158" r="25" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
        <circle cx="394" cy="158" r="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
      </svg>
    );
  }

  if (category === "bus") {
    return (
      <svg viewBox="0 0 600 220" className="w-full max-w-[540px] h-48" style={transformStyle} fill="none" aria-hidden="true">
        <ellipse cx="300" cy="194" rx="250" ry="13" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 4" />
        {/* Coach Silhouette */}
        <path d="M56 158 L56 64 C56 50 68 42 86 42 L488 42 C514 42 534 58 542 96 L546 158 L546 168 L56 168 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
        {/* Coach Windows */}
        {[82, 152, 222, 292, 362].map((x) => (
          <rect key={x} x={x} y="60" width="58" height="42" rx="3" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
        ))}
        <path d="M432 60 L492 60 L516 102 L432 102 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
        {/* Luggage bay */}
        <rect x="190" y="120" width="210" height="32" rx="3" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4 3" />
        {/* Wheels */}
        <circle cx="148" cy="170" r="26" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
        <circle cx="148" cy="170" r="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        <circle cx="448" cy="170" r="26" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
        <circle cx="448" cy="170" r="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
      </svg>
    );
  }

  // Default: KDH High-Roof Van
  return (
    <svg viewBox="0 0 560 220" className="w-full max-w-[520px] h-48" style={transformStyle} fill="none" aria-hidden="true">
      <ellipse cx="280" cy="192" rx="230" ry="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 4" />
      <path d="M70 154 L70 96 C70 76 84 60 108 60 L374 60 C406 60 440 82 466 106 L486 122 C494 128 498 138 498 154 L498 164 L70 164 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
      <path d="M100 76 L210 76 L210 112 L92 112 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
      <path d="M224 76 L340 76 L340 112 L224 112 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
      <path d="M354 76 L396 76 L444 112 L354 112 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
      <circle cx="152" cy="166" r="26" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
      <circle cx="152" cy="166" r="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
      <circle cx="422" cy="166" r="26" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
      <circle cx="422" cy="166" r="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
    </svg>
  );
}
