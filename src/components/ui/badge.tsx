import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline";
}

function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const variantStyles = {
    default: "border-transparent bg-[#FAFAFA] text-[#0A0A0A] shadow",
    secondary: "border-[#292929] bg-[#1A1A1A] text-[#FAFAFA] hover:bg-[#242424]",
    destructive: "border-red-500/30 bg-red-500/15 text-red-400",
    outline: "text-[#A1A1AA] border border-[#292929]",
  }[variant];

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-mono font-medium transition-colors focus:outline-none focus:ring-1 focus:ring-[#525252]",
        variantStyles,
        className
      )}
      {...props}
    />
  );
}

export { Badge };
