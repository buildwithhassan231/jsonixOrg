"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const positions = {
  bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
  top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
  left: "right-full top-1/2 -translate-y-1/2 mr-2",
  right: "left-full top-1/2 -translate-y-1/2 ml-2",
};

export function Tooltip({ children, content, side = "bottom" }) {
  const [visible, setVisible] = useState(false);

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && content && (
        <div
          className={cn(
            "absolute z-[200] pointer-events-none",
            positions[side] ?? positions.bottom
          )}
        >
          <div
            className="px-2.5 py-1.5 rounded-sm shadow-lg text-[11px] font-medium leading-snug"
            style={{
              background: "#1A1E25",
              color: "#F1F5F9",
              border: "1px solid #2A2F38",
              whiteSpace: "nowrap",
              maxWidth: "320px",
              overflowWrap: "break-word",
              wordBreak: "keep-all",
            }}
          >
            {content}
          </div>
        </div>
      )}
    </div>
  );
}
