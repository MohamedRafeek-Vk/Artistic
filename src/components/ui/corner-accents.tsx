import React from 'react';
import { cn } from '@/lib/utils';

interface CornerAccentsProps {
  className?: string;
  color?: string;
  wrapperClassName?: string;
}

/**
 * Architectural Decorative Corner Accents (Watermelon UI inspired).
 * Placed at the 4 corners of relative containers.
 * Encapsulated in an absolute inset-0 wrapper to guarantee complete isolation from parent
 * CSS rules (such as `space-y-*` or flex margins) which could otherwise displace corner marks.
 */
export function CornerAccents({
  className,
  color = 'border-white/40',
  wrapperClassName
}: CornerAccentsProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 !m-0 !p-0 z-10 select-none overflow-visible",
        wrapperClassName
      )}
      aria-hidden="true"
    >
      <div
        className={cn(
          "pointer-events-none absolute top-0 left-0 w-2.5 h-2.5 border-t border-l !mt-0 !mb-0 !m-0",
          color,
          className
        )}
      />
      <div
        className={cn(
          "pointer-events-none absolute top-0 right-0 w-2.5 h-2.5 border-t border-r !mt-0 !mb-0 !m-0",
          color,
          className
        )}
      />
      <div
        className={cn(
          "pointer-events-none absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l !mt-0 !mb-0 !m-0",
          color,
          className
        )}
      />
      <div
        className={cn(
          "pointer-events-none absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r !mt-0 !mb-0 !m-0",
          color,
          className
        )}
      />
    </div>
  );
}
