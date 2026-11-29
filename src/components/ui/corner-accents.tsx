import React from 'react';
import { cn } from '@/lib/utils';

interface CornerAccentsProps {
  className?: string;
  color?: string;
}

/**
 * Architectural Decorative Corner Accents (Watermelon UI inspired).
 * Placed at the 4 corners of relative containers.
 * Uses strict !mt-0 !mb-0 !m-0 to eliminate unwanted vertical displacement caused
 * by parent `space-y-*` layout rules on subsequent children (such as top-right).
 */
export function CornerAccents({ className, color = 'border-white/40' }: CornerAccentsProps) {
  return (
    <>
      <div
        className={cn(
          "pointer-events-none absolute top-0 left-0 w-2.5 h-2.5 border-t border-l !mt-0 !mb-0 !m-0 z-10",
          color,
          className
        )}
        aria-hidden="true"
      />
      <div
        className={cn(
          "pointer-events-none absolute top-0 right-0 w-2.5 h-2.5 border-t border-r !mt-0 !mb-0 !m-0 z-10",
          color,
          className
        )}
        aria-hidden="true"
      />
      <div
        className={cn(
          "pointer-events-none absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l !mt-0 !mb-0 !m-0 z-10",
          color,
          className
        )}
        aria-hidden="true"
      />
      <div
        className={cn(
          "pointer-events-none absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r !mt-0 !mb-0 !m-0 z-10",
          color,
          className
        )}
        aria-hidden="true"
      />
    </>
  );
}

export default CornerAccents;
