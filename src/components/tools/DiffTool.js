"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { ThreePaneSplit } from "@/components/editor/SplitPane";
import { EditorPanel } from "@/components/editor/EditorPanel";
import { InputToolbar, OutputToolbar } from "@/components/editor/EditorToolbar";
import { StatusBar } from "@/components/editor/StatusBar";
import { diffJSON } from "@/lib/json-utils";
import { formatDiffOutput, getDiffSummary } from "@/lib/diff-utils";
import { getSampleJSON } from "@/lib/json-utils";

const SAMPLE_MODIFIED = JSON.stringify(
  {
    name: "Jsonix",
    version: "2.0.0",
    description: "Developer Tools. No Signup. No Limits. Now faster.",
    features: ["formatter", "validator", "minifier", "diff", "converter", "tree-view"],
    author: {
      name: "Developer",
      email: "dev@Jsonix.dev",
      location: {
        city: "New York",
        country: "USA",
      },
    },
    stats: {
      users: 100000,
      dailyRequests: 1200000,
      uptime: 99.99,
      isOpenSource: true,
      license: "MIT",
    },
    tags: ["json", "tools", "developer", "free", "open-source"],
  },
  null,
  2
);

export function DiffTool() {
  const [original, setOriginal] = useState("");
  const [modified, setModified] = useState("");
  const [diffOutput, setDiffOutput] = useState("");
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const debounceRef = useRef(null);

  const runDiff = useCallback((orig, mod) => {
    if (!orig.trim() && !mod.trim()) {
      setDiffOutput("");
      setSummary(null);
      setError("");
      return;
    }

    const { diffs, error: err } = diffJSON(orig, mod);
    if (err) {
      setDiffOutput(`// Error: ${err}`);
      setSummary(null);
      setError(err);
    } else {
      setDiffOutput(formatDiffOutput(diffs));
      setSummary(getDiffSummary(diffs));
      setError("");
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runDiff(original, modified), 300);
    return () => clearTimeout(debounceRef.current);
  }, [original, modified, runDiff]);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e) {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === "k") {
        e.preventDefault();
        setOriginal("");
        setModified("");
        setDiffOutput("");
        setSummary(null);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  function loadSamples() {
    setOriginal(getSampleJSON());
    setModified(SAMPLE_MODIFIED);
  }

  const hasDiff = summary !== null;

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 54px)", overflow: "hidden" }}>
      {/* Summary bar */}
      {hasDiff && (
        <div
          className="flex items-center gap-4 px-4 shrink-0"
          style={{
            height: "36px",
            background: "var(--surface)",
            borderBottom: "1px solid var(--border)",
            fontSize: "12px",
          }}
        >
          <span className="text-[var(--text-muted)] font-medium">Diff Summary:</span>
          <span className="flex items-center gap-1 text-[#10B981]">
            <span className="font-bold">+{summary.added}</span>
            <span>added</span>
          </span>
          <span className="flex items-center gap-1 text-[#EF4444]">
            <span className="font-bold">-{summary.removed}</span>
            <span>removed</span>
          </span>
          <span className="flex items-center gap-1 text-[#F59E0B]">
            <span className="font-bold">~{summary.modified}</span>
            <span>modified</span>
          </span>
          {summary.added === 0 && summary.removed === 0 && summary.modified === 0 && (
            <span className="text-[#10B981] font-medium">✓ Identical</span>
          )}
        </div>
      )}

      {/* Three-pane layout */}
      <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
        {/* Mobile: stacked — flex-1 splits height equally */}
        <div className="flex flex-col flex-1 md:hidden overflow-hidden">
          {[
            { label: "ORIGINAL", value: original, onChange: setOriginal },
            { label: "MODIFIED", value: modified, onChange: setModified },
          ].map(({ label, value, onChange }) => (
            <div key={label} className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
              <InputToolbar
                label={label}
                onPaste={(text) => onChange(text)}
                onUpload={(text) => onChange(text)}
                onSample={loadSamples}
                onClear={() => onChange("")}
              />
              <EditorPanel value={value} onChange={onChange} language="json" />
              <StatusBar value={value} />
            </div>
          ))}
          <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
            <OutputToolbar value={diffOutput} filename="diff.txt" isEmpty={!diffOutput} label="DIFF" />
            <EditorPanel value={diffOutput} language="plaintext" readOnly />
          </div>
        </div>

        {/* Desktop: three panes */}
        <div className="hidden md:flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
          <ThreePaneSplit
            left={
              <div className="flex flex-col h-full overflow-hidden">
                <InputToolbar
                  label="ORIGINAL"
                  onPaste={(text) => setOriginal(text)}
                  onUpload={(text) => setOriginal(text)}
                  onSample={loadSamples}
                  onClear={() => setOriginal("")}
                />
                <EditorPanel
                  value={original}
                  onChange={setOriginal}
                  language="json"
                  placeholder="Original JSON..."
                />
                <StatusBar value={original} />
              </div>
            }
            middle={
              <div className="flex flex-col h-full overflow-hidden">
                <InputToolbar
                  label="MODIFIED"
                  onPaste={(text) => setModified(text)}
                  onUpload={(text) => setModified(text)}
                  onSample={loadSamples}
                  onClear={() => setModified("")}
                />
                <EditorPanel
                  value={modified}
                  onChange={setModified}
                  language="json"
                  placeholder="Modified JSON..."
                />
                <StatusBar value={modified} />
              </div>
            }
            right={
              <div className="flex flex-col h-full overflow-hidden">
                <OutputToolbar
                  value={diffOutput}
                  filename="diff.txt"
                  isEmpty={!diffOutput}
                  label="DIFF"
                />
                <EditorPanel
                  value={diffOutput}
                  language="plaintext"
                  readOnly
                  placeholder="Differences will appear here..."
                />
                <StatusBar value={diffOutput} />
              </div>
            }
          />
        </div>
      </div>
    </div>
  );
}
