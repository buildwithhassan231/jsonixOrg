"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { EditorPanel } from "@/components/editor/EditorPanel";
import { InputToolbar } from "@/components/editor/EditorToolbar";
import { StatusBar } from "@/components/editor/StatusBar";
import { validateJSON, getSampleJSON } from "@/lib/json-utils";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

// Fixed viewport height — editor fills screen, SEO content scrolls below
const EDITOR_H = "calc(100vh - 54px)";

export function ValidatorTool() {
  const [input, setInput] = useState("");
  const [validation, setValidation] = useState({ valid: false, errors: [], stats: null });
  const [indentSize, setIndentSize] = useState(2);
  const debounceRef = useRef(null);

  const runValidation = useCallback((value) => {
    if (!value.trim()) { setValidation({ valid: false, errors: [], stats: null }); return; }
    setValidation(validateJSON(value));
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runValidation(input), 300);
    return () => clearTimeout(debounceRef.current);
  }, [input, runValidation]);

  useEffect(() => {
    function handleKey(e) {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === "k") {
        e.preventDefault();
        setInput(""); setValidation({ valid: false, errors: [], stats: null });
        toast("Cleared", { duration: 1000 });
      }
      if (mod && e.shiftKey && e.key === "S") {
        e.preventDefault(); setInput(getSampleJSON());
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const isValid = input.trim() ? validation.valid : null;

  return (
    <div
      className="flex flex-col"
      style={{ height: "calc(100vh - 54px)", overflow: "hidden" }}
    >
      {/* Editor — fills remaining height above results panel */}
      <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
        <InputToolbar
          onPaste={(text) => setInput(text)}
          onUpload={(text) => setInput(text)}
          onSample={() => setInput(getSampleJSON())}
          onClear={() => { setInput(""); setValidation({ valid: false, errors: [], stats: null }); }}
          label="JSON INPUT"
          onEmptyPaste={(text) => setInput(text)}
          onEmptyUpload={(text) => setInput(text)}
          onEmptySample={() => setInput(getSampleJSON())}
        />
        <EditorPanel
          value={input}
          onChange={setInput}
          language="json"
          isValid={isValid}
          onEmptyPaste={(text) => setInput(text)}
          onEmptyUpload={(text) => setInput(text)}
          onEmptySample={() => setInput(getSampleJSON())}
        />
        <StatusBar
          value={input}
          isValid={isValid}
          errorMessage={validation.errors[0]?.message || ""}
          indentSize={indentSize}
          onIndentChange={setIndentSize}
        />
      </div>

      {/* Results panel — fixed max-height, scrolls internally */}
      <div
        className="shrink-0 overflow-y-auto"
        style={{
          maxHeight: "260px",
          borderTop: "1px solid var(--border)",
          background: "var(--surface)",
        }}
      >
        {!input.trim() && (
          <div className="flex items-center justify-center h-16 text-[13px] text-[var(--text-muted)]">
            Enter JSON above to validate
          </div>
        )}

        {input.trim() && validation.valid && validation.stats && (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle size={16} className="text-[#10B981]" />
              <span className="text-[13px] font-semibold text-[#10B981]">Valid JSON</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: "Total Keys", value: validation.stats.totalKeys },
                { label: "Max Depth",  value: validation.stats.depth    },
                { label: "Arrays",     value: validation.stats.arrays   },
                { label: "Objects",    value: validation.stats.objects  },
                { label: "Strings",    value: validation.stats.strings  },
                { label: "Numbers",    value: validation.stats.numbers  },
                { label: "Booleans",   value: validation.stats.booleans },
                { label: "Nulls",      value: validation.stats.nulls    },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-md p-2.5"
                  style={{ background: "var(--surface-elevated)", border: "1px solid var(--border)" }}
                >
                  <div className="text-[10px] uppercase tracking-wide mb-1 text-[var(--text-muted)]">{stat.label}</div>
                  <div className="text-[17px] font-semibold text-[var(--text-primary)]">
                    {stat.value.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {input.trim() && !validation.valid && validation.errors.length > 0 && (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <XCircle size={16} className="text-[#EF4444]" />
              <span className="text-[13px] font-semibold text-[#EF4444]">Invalid JSON</span>
            </div>
            <div className="space-y-2">
              {validation.errors.map((err, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 p-2.5 rounded-md"
                  style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}
                >
                  <AlertCircle size={13} className="text-[#EF4444] mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[12px] font-medium text-[#EF4444]">
                      Line {err.line}, Col {err.col}:
                    </span>
                    <span className="text-[12px] ml-1.5 text-[var(--text-secondary)]">
                      {err.message}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
