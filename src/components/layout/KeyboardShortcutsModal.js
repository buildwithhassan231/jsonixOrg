"use client";

import { useEffect } from "react";
import { X, Keyboard } from "lucide-react";

const shortcuts = [
  { action: "Format JSON",    keys: ["Ctrl", "Shift", "F"] },
  { action: "Minify JSON",    keys: ["Ctrl", "Shift", "M"] },
  { action: "Copy Output",    keys: ["Ctrl", "Shift", "C"] },
  { action: "Clear All",      keys: ["Ctrl", "K"]          },
  { action: "Load Sample",    keys: ["Ctrl", "Shift", "S"] },
  { action: "Toggle Theme",   keys: ["Ctrl", "Shift", "L"] },
  { action: "This modal",     keys: ["Ctrl", "/"]          },
  { action: "Close / Cancel", keys: ["Esc"]                },
];

export function KeyboardShortcutsModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
    >
      <div
        className="absolute inset-0"
        style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
        onClick={onClose}
      />

      <div
        className="relative w-full shadow-2xl page-in"
        style={{
          maxWidth: "480px",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "12px",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-2">
            <Keyboard size={16} className="text-[#3B82F6]" />
            <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] cursor-pointer"
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>

        {/* Shortcuts grid */}
        <div className="p-6">
          <div className="grid grid-cols-2 gap-x-8 gap-y-3">
            {shortcuts.map((s, i) => (
              <div key={i} className="flex items-center justify-between gap-3">
                <span className="text-[13px] text-[var(--text-secondary)]">{s.action}</span>
                <div className="flex items-center gap-1 shrink-0">
                  {s.keys.map((key, j) => (
                    <span key={j} className="flex items-center gap-1">
                      <kbd
                        className="inline-flex items-center px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                        style={{
                          background: "var(--surface-elevated)",
                          border: "1px solid var(--border)",
                          borderRadius: "6px",
                          boxShadow: "0 2px 0 rgba(0,0,0,0.15)",
                          fontFamily: "var(--font-jetbrains-mono), monospace",
                        }}
                      >
                        {key}
                      </kbd>
                      {j < s.keys.length - 1 && (
                        <span className="text-[var(--text-muted)] text-[10px]">+</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="px-6 py-3 text-[11px] text-[var(--text-muted)]"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          On Mac, use ⌘ (Cmd) instead of Ctrl
        </div>
      </div>
    </div>
  );
}
