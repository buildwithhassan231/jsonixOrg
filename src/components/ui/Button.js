"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/cn";

const variants = {
  default: "border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)] bg-transparent",
  primary: "bg-[#3B82F6] text-white hover:bg-[#2563EB] border border-[#3B82F6]",
  ghost: "text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)] border border-transparent",
  danger: "border border-[var(--border)] text-[#EF4444] hover:bg-[#EF4444]/10 bg-transparent",
};

const sizes = {
  xs: "h-6 px-2 text-[11px]",
  sm: "h-7 px-3 text-xs",
  md: "h-8 px-4 text-sm",
  lg: "h-9 px-5 text-sm",
};

export const Button = forwardRef(function Button(
  { children, variant = "default", size = "sm", className = "", disabled = false, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-sm font-medium cursor-pointer select-none whitespace-nowrap",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        "focus:outline-none focus:ring-1 focus:ring-[#3B82F6] focus:ring-offset-0",
        variants[variant] ?? variants.default,
        sizes[size] ?? sizes.sm,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
});
