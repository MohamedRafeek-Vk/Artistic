import React from 'react';
import { cn } from '@/lib/utils';

interface CornerAccentsProps {
  className?: string;
  color?: string;
  wrapperClassName?: string;
}

/**
 * Architectural Decorative Corner Accents.
 * Positions four 12px L-shaped corner marks precisely on the visible outer corners
 * of a relative container, accounting for the 1px border width via `-inset-[1px]`.
 * Fully immune to parent overflow/clipping when parent uses `overflow-visible`.
 */
export function CornerAccents({
  className,
  color = 'border-neutral-400',
  wrapperClassName
}: CornerAccentsProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute -inset-[1px] !m-0 !p-0 z-20 select-none overflow-visible",
        wrapperClassName
      )}
      aria-hidden="true"
    >
      {/* Top-Left */}
      <span
        className={cn(
          "pointer-events-none absolute top-0 left-0 w-3 h-3 border-t border-l !m-0 !p-0 !transform-none",
          color,
          className
        )}
      />
      {/* Top-Right */}
      <span
        className={cn(
          "pointer-events-none absolute top-0 right-0 w-3 h-3 border-t border-r !m-0 !p-0 !transform-none",
          color,
          className
        )}
      />
      {/* Bottom-Left */}
      <span
        className={cn(
          "pointer-events-none absolute bottom-0 left-0 w-3 h-3 border-b border-l !m-0 !p-0 !transform-none",
          color,
          className
        )}
      />
      {/* Bottom-Right */}
      <span
        className={cn(
          "pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b border-r !m-0 !p-0 !transform-none",
          color,
          className
        )}
      />
    </div>
  );
}
