import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  className?: string;
  sizes?: string;
  priority?: boolean;
}

/**
 * Circular TrueWay Lanka brand emblem rendered from /public/imgs/logo.jpeg.
 */
export function BrandLogo({
  className = "w-9 h-9 border border-golden-bronze/60",
  sizes = "40px",
  priority = false,
}: BrandLogoProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 overflow-hidden rounded-full bg-white ${className}`}
    >
      <Image
        src="/imgs/logo.jpeg"
        alt="TrueWay Lanka logo"
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    </span>
  );
}
