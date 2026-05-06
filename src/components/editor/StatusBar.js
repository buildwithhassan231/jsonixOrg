"use client";

import { useState, useEffect, useRef } from "react";
import { formatFileSize } from "@/lib/json-utils";
import { cn } from "@/lib/cn";

export function StatusBar({
  value = "",
  isValid = null,
  errorMessage = "",
  indentSize = 2,
  onIndentChange,
  showOnlyStatus = false,
}) {
  const [indentOpen, setIndentOpen] = useState(false);
  const [flashClass, setFlashClass] = useState("");
  const [pulseValid, setPulseValid] = useState(false);
  const prevValid = useRef(null);

  useEffect(() => {
    if (isValid === true && prevValid.current !== true) {
      setFlashClass("valid-flash");
      setPulseValid(true);
      const t1 = setTimeout(() => setFlashClass(""), 700);
      const t2 = setTimeout(() => setPulseValid(false), 500);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
    prevValid.current = isValid;
  }, [isValid]);

  const chars = value.length;
  const lines = value ? value.split("\n").length : 0;
  const size = formatFileSize(new Blob([value]).size);
  const currentIndentLabel = indentSize === "tab" ? "Tabs" : `${indentSize} spaces`;

  const indentOptions = [
    { label: "2 spaces", value: 2 },
    { label: "4 spaces", value: 4 },
    { label: "Tabs",     value: "tab" },
  ];

  return (
    <div
      className={cn("flex items-center justify-between px-3 shrink-0 select-none", flashClass)}
      style={{
        height: "26px",
        background: "var(--statusbar-bg)",
        borderTop: "1px solid var(--border)",
        fontSize: "11px",
        fontFamily: "var(--font-jetbrains-mono), monospace",
        color: "var(--text-muted)",
      }}
    >
      {/* Left */}
      <div className="flex items-center gap-2">
        {isValid === true && (
          <span className={cn("flex items-center gap-1 text-[#10B981]", pulseValid && "valid-pulse")}>
            <span style={{ fontSize: "8px" }}>●</span>
            <span>Valid JSON</span>
          </span>
        )}
        {isValid === false && (
          <span className="flex items-center gap-1 text-[#EF4444]">
            <span>✗</span>
            <span className="truncate max-w-[220px]">
              {errorMessage ? `Error: ${errorMessage}` : "Invalid JSON"}
            </span>
          </span>
        )}
        {isValid === null && <span className="text-[var(--border)]">—</span>}

        {!showOnlyStatus && chars > 0 && (
          <>
            <span className="text-[var(--border)]">|</span>
            <span>{chars.toLocaleString()} chars</span>
            <span className="text-[var(--border)]">|</span>
            <span>{lines.toLocaleString()} lines</span>
            <span className="text-[var(--border)]">|</span>
            <span>{size}</span>
          </>
        )}
      </div>

      {/* Right */}
      {!showOnlyStatus && (
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setIndentOpen((v) => !v)}
              className="hover:text-[var(--text-secondary)] cursor-pointer transition-colors"
            >
              {currentIndentLabel}
            </button>
            {indentOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIndentOpen(false)} />
                <div
                  className="absolute bottom-full right-0 z-20 mb-1 rounded-lg overflow-hidden shadow-2xl"
                  style={{
                    background: "var(--surface-elevated)",
                    border: "1px solid var(--border)",
                    minWidth: "110px",
                  }}
                >
                  {indentOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => { onIndentChange?.(opt.value); setIndentOpen(false); }}
                      className={cn(
                        "w-full text-left px-3 py-2 text-[11px] cursor-pointer hover:bg-[var(--surface)]",
                        indentSize === opt.value ? "text-[#3B82F6]" : "text-[var(--text-secondary)]"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <span className="text-[var(--border)]">|</span>
          <span>UTF-8</span>
          <span className="text-[var(--border)]">|</span>
          <span>JSON</span>
        </div>
      )}
    </div>
  );
}
