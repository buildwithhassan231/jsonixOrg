"use client";

import { Tooltip } from "./Tooltip";

export function PrivacyBadge() {
  return (
    <Tooltip content="100% client-side. No data sent to any server." side="bottom">
      <div className="flex items-center gap-1.5 cursor-default select-none px-1">
        {/* Ping animation dot */}
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-60" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]" />
        </span>
        <span className="text-[11px] font-medium text-[#34D399] hidden sm:block whitespace-nowrap">
          Privacy Safe
        </span>
      </div>
    </Tooltip>
  );
}
