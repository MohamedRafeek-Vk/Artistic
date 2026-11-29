import React from "react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: number | string;
  showWordmark?: boolean;
  wordmarkClassName?: string;
}

/**
 * Geometric Abstract 'A' Logo for Artistic
 * Architectural, faceted monogram with precision negative space and cantilevered crossbar.
 * Designed specifically for a high-end creative portfolio platform.
 */
export function LogoIcon({ className, size = 28 }: { className?: string; size?: number | string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0 transition-transform duration-300", className)}
      aria-label="Artistic Logo"
    >
      {/* Precision chiseled A monogram with 3 architectural planes */}
      {/* Plane 1: Primary illuminated left facet */}
      <path
        d="M32 6L11 54H21L32 29L32 6Z"
        fill="currentColor"
        className="text-white"
      />
      
      {/* Plane 2: Ambient shaded right facet */}
      <path
        d="M32 6L32 29L43 54H53L32 6Z"
        fill="currentColor"
        className="text-neutral-400"
      />

      {/* Plane 3: Cantilevered architectural crossbar with precision offset */}
      <path
        d="M16 38H48L44 44H20L16 38Z"
        fill="currentColor"
        className="text-white"
      />

      {/* Modern micro-accent: Precision focal apex datum */}
      <line
        x1="32"
        y1="6"
        x2="32"
        y2="29"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-black/60"
      />
    </svg>
  );
}

export default function Logo({
  className,
  size = 28,
  showWordmark = true,
  wordmarkClassName,
}: LogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5 group select-none", className)}>
      <div className="relative flex items-center justify-center p-1 rounded-md border border-white/10 bg-white/[0.03] group-hover:border-white/20 group-hover:bg-white/[0.06] transition-all duration-300">
        <LogoIcon size={size} />
      </div>
      {showWordmark && (
        <span
          className={cn(
            "font-mono font-semibold tracking-wider text-sm uppercase text-white transition-colors group-hover:text-white/90",
            wordmarkClassName
          )}
        >
          Artistic
        </span>
      )}
    </div>
  );
}
