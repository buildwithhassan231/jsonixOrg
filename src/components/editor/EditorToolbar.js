"use client";

import { useState, useRef } from "react";
import {
  Clipboard, Upload, FileJson, Trash2,
  Copy, Download, ChevronDown, ChevronUp, Check,
} from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";
import toast from "react-hot-toast";

const TOOLBAR_H = 40;

/* ─── Panel label badge ─────────────────────────────────────────────────── */
function PanelBadge({ state = "default", label }) {
  const styles = {
    default:    { bg: "var(--surface-elevated)", border: "var(--border)", color: "var(--text-muted)" },
    valid:      { bg: "rgba(16,185,129,0.1)",    border: "rgba(16,185,129,0.2)",  color: "#10B981" },
    invalid:    { bg: "rgba(239,68,68,0.1)",     border: "rgba(239,68,68,0.2)",   color: "#EF4444" },
    processing: { bg: "rgba(59,130,246,0.1)",    border: "rgba(59,130,246,0.2)",  color: "#3B82F6" },
  };
  const s = styles[state] ?? styles.default;
  return (
    <span
      className="text-[10px] font-semibold tracking-[0.12em] uppercase select-none shrink-0 px-2 py-0.5 rounded"
      style={{ background: s.bg, border: `1px solid ${s.border}`, color: s.color, transition: "all 300ms ease" }}
    >
      {label}
    </span>
  );
}

/* ─── Toolbar button ────────────────────────────────────────────────────── */
function TBtn({ onClick, disabled, variant = "default", title, children }) {
  const base = "inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[12px] font-medium cursor-pointer select-none whitespace-nowrap disabled:opacity-30 disabled:cursor-not-allowed focus:outline-none border";
  const variants = {
    default:  "border-[var(--border)] text-[var(--text-secondary)] bg-transparent hover:bg-[var(--surface-elevated)] hover:border-[var(--border)] hover:text-[var(--text-primary)] active:scale-[0.98]",
    danger:   "border-transparent text-[var(--text-secondary)] bg-transparent hover:bg-[rgba(239,68,68,0.08)] hover:border-[rgba(239,68,68,0.3)] hover:text-[#EF4444] active:scale-[0.98]",
    download: "border-[var(--border)] text-[var(--text-secondary)] bg-transparent hover:bg-[rgba(59,130,246,0.08)] hover:border-[rgba(59,130,246,0.3)] hover:text-[#3B82F6] active:scale-[0.98]",
  };
  return (
    <Tooltip content={title}>
      <button
        onClick={onClick}
        disabled={disabled}
        className={cn(base, variants[variant] ?? variants.default)}
        style={{ transition: "all 150ms ease" }}
      >
        {children}
      </button>
    </Tooltip>
  );
}

/* ─── Divider ───────────────────────────────────────────────────────────── */
function Div() {
  return <span className="w-px h-4 shrink-0 mx-1 bg-[var(--border)]" />;
}

/* ─── InputToolbar ──────────────────────────────────────────────────────── */
export function InputToolbar({
  onPaste, onUpload, onSample, onClear,
  label = "INPUT",
  showOptions = false,
  indentSize, onIndentChange,
  sortKeys, onSortKeysChange,
  formatOnPaste, onFormatOnPasteChange,
}) {
  const fileInputRef = useRef(null);

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      onPaste(text);
    } catch {
      toast.error("Clipboard access denied. Please paste manually.");
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      onUpload(text);
      toast.success(`✓ File loaded — ${text.length.toLocaleString()} chars`);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div
      className="flex items-center gap-1.5 px-3 shrink-0 overflow-x-auto"
      style={{
        height: `${TOOLBAR_H}px`,
        background: "var(--surface-elevated)",
        borderBottom: "1px solid var(--border)",
        scrollbarWidth: "none",
      }}
    >
      <PanelBadge state="default" label={label} />
      <Div />

      <TBtn onClick={handlePaste} title="Paste from clipboard">
        <Clipboard size={13} />
        <span className="hidden sm:inline">Paste</span>
      </TBtn>
      <TBtn onClick={() => fileInputRef.current?.click()} title="Upload .json / .txt file">
        <Upload size={13} />
        <span className="hidden sm:inline">Upload</span>
      </TBtn>
      <TBtn onClick={onSample} title="Load sample JSON (Ctrl+Shift+S)">
        <FileJson size={13} />
        <span className="hidden sm:inline">Sample</span>
      </TBtn>

      <Div />

      <TBtn onClick={onClear} variant="danger" title="Clear editor (Ctrl+K)">
        <Trash2 size={13} />
        <span className="hidden sm:inline">Clear</span>
      </TBtn>

      {showOptions && (
        <>
          <Div />
          <span className="text-[10px] text-[var(--text-muted)] font-medium tracking-wide shrink-0 uppercase">
            Indent
          </span>
          <div className="flex items-center" style={{ gap: "2px" }}>
            {[2, 4, "tab"].map((s) => (
              <button
                key={s}
                onClick={() => onIndentChange?.(s)}
                className={cn(
                  "h-7 px-2.5 text-[12px] font-medium cursor-pointer border select-none",
                  "first:rounded-l-md last:rounded-r-md",
                  indentSize === s
                    ? "bg-[rgba(59,130,246,0.15)] border-[rgba(59,130,246,0.4)] text-[#3B82F6]"
                    : "border-[var(--border)] text-[var(--text-muted)] bg-transparent hover:bg-[var(--surface)] hover:text-[var(--text-secondary)]"
                )}
                style={{ transition: "all 150ms ease" }}
              >
                {s === "tab" ? "Tab" : s}
              </button>
            ))}
          </div>

          <Div />

          <label className="flex items-center gap-1.5 cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={sortKeys}
              onChange={(e) => onSortKeysChange?.(e.target.checked)}
              className="w-3 h-3 accent-[#3B82F6]"
            />
            <span className="text-[12px] text-[var(--text-secondary)] whitespace-nowrap">Sort keys</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={formatOnPaste}
              onChange={(e) => onFormatOnPasteChange?.(e.target.checked)}
              className="w-3 h-3 accent-[#3B82F6]"
            />
            <span className="text-[12px] text-[var(--text-secondary)] whitespace-nowrap">Fmt on paste</span>
          </label>
        </>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.txt,.yaml,.yml,.csv"
        className="hidden"
        onChange={handleFileChange}
        aria-label="Upload file"
      />
    </div>
  );
}

/* ─── OutputToolbar ─────────────────────────────────────────────────────── */
export function OutputToolbar({
  value,
  filename = "output.json",
  isValid = null,
  isEmpty = true,
  isProcessing = false,
  label = "OUTPUT",
  onExpandAll,
  onCollapseAll,
  showTreeControls = false,
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("✓ Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy to clipboard.");
    }
  }

  function handleDownload() {
    if (!value) return;
    const blob = new Blob([value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("✓ Downloaded successfully");
  }

  let badgeState = "default";
  let badgeLabel = label;
  if (isProcessing)                       { badgeState = "processing"; badgeLabel = "⟳ PROCESSING"; }
  else if (!isEmpty && isValid === true)  { badgeState = "valid";      badgeLabel = "✓ VALID"; }
  else if (!isEmpty && isValid === false) { badgeState = "invalid";    badgeLabel = "✗ ERROR"; }

  return (
    <div
      className="flex items-center gap-1.5 px-3 shrink-0"
      style={{
        height: `${TOOLBAR_H}px`,
        background: "var(--surface-elevated)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <PanelBadge state={badgeState} label={badgeLabel} />
      <div className="flex-1" />

      {showTreeControls && (
        <>
          <TBtn onClick={onExpandAll} title="Expand all nodes">
            <ChevronDown size={13} />
            <span className="hidden sm:inline">Expand</span>
          </TBtn>
          <TBtn onClick={onCollapseAll} title="Collapse all nodes">
            <ChevronUp size={13} />
            <span className="hidden sm:inline">Collapse</span>
          </TBtn>
          <Div />
        </>
      )}

      {/* Copy — green success state */}
      <Tooltip content="Copy to clipboard (Ctrl+Shift+C)">
        <button
          onClick={handleCopy}
          disabled={isEmpty}
          className={cn(
            "inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[12px] font-medium cursor-pointer select-none border",
            "disabled:opacity-30 disabled:cursor-not-allowed focus:outline-none",
            copied
              ? "bg-[rgba(16,185,129,0.15)] border-[rgba(16,185,129,0.3)] text-[#10B981]"
              : "border-[var(--border)] text-[var(--text-secondary)] bg-transparent hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
          )}
          style={{ transition: "all 150ms ease" }}
        >
          {copied ? <Check size={13} className="scale-in" /> : <Copy size={13} />}
          <span className="hidden sm:inline">{copied ? "Copied!" : "Copy"}</span>
        </button>
      </Tooltip>

      <TBtn onClick={handleDownload} disabled={isEmpty} variant="download" title="Download file">
        <Download size={13} />
        <span className="hidden sm:inline">Download</span>
      </TBtn>
    </div>
  );
}
