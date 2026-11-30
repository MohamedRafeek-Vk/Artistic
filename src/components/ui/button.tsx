import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    const variantStyles = {
      default: "bg-[#FAFAFA] text-[#0A0A0A] font-semibold hover:bg-neutral-200 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]",
      destructive: "bg-red-600 text-white shadow-sm hover:bg-red-500",
      outline: "border border-[#292929] bg-transparent hover:bg-[#1A1A1A] text-[#FAFAFA]",
      secondary: "bg-[#1A1A1A] text-[#FAFAFA] hover:bg-[#242424] border border-[#292929]",
      ghost: "hover:bg-[#1A1A1A] text-[#A1A1AA] hover:text-[#FAFAFA]",
      link: "text-[#FAFAFA] underline-offset-4 hover:underline",
    }[variant];

    const sizeStyles = {
      default: "h-9 px-4 py-2 text-xs sm:text-sm",
      sm: "h-8 rounded-md px-3 text-xs",
      lg: "h-11 rounded-md px-8 text-sm sm:text-base",
      icon: "h-8 w-8 rounded-md p-0 flex items-center justify-center",
    }[size];

    return (
      <button
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#525252] disabled:pointer-events-none disabled:opacity-50",
          variantStyles,
          sizeStyles,
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
