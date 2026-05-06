"use client";

import { cn } from "@/lib/cn";

const variants = {
  default: "bg-[var(--surface-elevated)] text-[var(--text-secondary)] border-[var(--border)]",
  valid: "bg-[#10B981]/10 text-[#10B981] border-[#10B981]/30",
  invalid: "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30",
  warning: "bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30",
  info: "bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/30",
};

export function Badge({ children, variant = "default", className = "" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium rounded-sm border uppercase tracking-wide",
        variants[variant] ?? variants.default,
        className
      )}
    >
      {children}
    </span>
  );
}
