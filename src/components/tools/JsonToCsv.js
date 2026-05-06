"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { SplitPane } from "@/components/editor/SplitPane";
import { EditorPanel } from "@/components/editor/EditorPanel";
import { InputToolbar, OutputToolbar } from "@/components/editor/EditorToolbar";
import { StatusBar } from "@/components/editor/StatusBar";
import { jsonToCSV, getSampleJSON } from "@/lib/json-utils";
import { cn } from "@/lib/cn";

export function JsonToCsvTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [isValid, setIsValid] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [delimiter, setDelimiter] = useState(",");
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [flatten, setFlatten] = useState(false);
  const [previewRows, setPreviewRows] = useState([]);
  const [previewHeaders, setPreviewHeaders] = useState([]);
  const debounceRef = useRef(null);

  const processInput = useCallback(
    (value, delim, headers, flat) => {
      if (!value.trim()) {
        setOutput("");
        setIsValid(null);
        setErrorMsg("");
        setPreviewRows([]);
        setPreviewHeaders([]);
        return;
      }

      const { result, error } = jsonToCSV(value, delim, headers, flat);
      if (error) {
        setOutput("");
        setIsValid(false);
        setErrorMsg(error);
        setPreviewRows([]);
        setPreviewHeaders([]);
      } else {
        setOutput(result);
        setIsValid(true);
        setErrorMsg("");
        // Build preview
        buildPreview(result, headers);
      }
    },
    []
  );

  function buildPreview(csv, hasHeaders) {
    if (!csv) return;
    const lines = csv.split("\n").filter((l) => l.trim());
    if (lines.length === 0) return;

    let headers = [];
    let dataLines = lines;

    if (hasHeaders && lines.length > 0) {
      headers = parseCSVLine(lines[0]);
      dataLines = lines.slice(1);
    } else {
      headers = lines[0] ? lines[0].split(",").map((_, i) => `Col ${i + 1}`) : [];
    }

    const rows = dataLines.slice(0, 5).map((line) => parseCSVLine(line));
    setPreviewHeaders(headers);
    setPreviewRows(rows);
  }

  function parseCSVLine(line) {
    const result = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (line[i] === "," && !inQuotes) {
        result.push(current);
        current = "";
      } else {
        current += line[i];
      }
    }
    result.push(current);
    return result;
  }

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(
      () => processInput(input, delimiter, includeHeaders, flatten),
      300
    );
    return () => clearTimeout(debounceRef.current);
  }, [input, delimiter, includeHeaders, flatten, processInput]);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e) {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === "k") {
        e.preventDefault();
        setInput("");
        setOutput("");
        setIsValid(null);
        setPreviewRows([]);
        setPreviewHeaders([]);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 54px)", overflow: "hidden" }}>
      {/* Options */}
      <div
        className="flex items-center gap-4 px-3 shrink-0 flex-wrap"
        style={{
          minHeight: "32px",
          background: "var(--surface)",
          borderBottom: "1px solid var(--border)",
          fontSize: "12px",
          color: "var(--text-secondary)",
          paddingTop: "4px",
          paddingBottom: "4px",
        }}
      >
        <span className="font-medium text-[var(--text-muted)]">Delimiter:</span>
        {[
          { label: "Comma", value: "," },
          { label: "Semicolon", value: ";" },
          { label: "Tab", value: "\t" },
        ].map((opt) => (
          <button
            key={opt.value}
            onClick={() => setDelimiter(opt.value)}
            className={cn(
              "px-2 py-0.5 rounded-sm text-[11px] font-medium cursor-pointer",
              delimiter === opt.value
                ? "bg-[#3B82F6]/20 text-[#3B82F6] border border-[#3B82F6]/40"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent hover:border-[var(--border)]"
            )}
          >
            {opt.label}
          </button>
        ))}
        <div className="w-px h-4 bg-[var(--border)]" />
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={includeHeaders}
            onChange={(e) => setIncludeHeaders(e.target.checked)}
            className="w-3 h-3 accent-[#3B82F6]"
          />
          <span>Include headers</span>
        </label>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={flatten}
            onChange={(e) => setFlatten(e.target.checked)}
            className="w-3 h-3 accent-[#3B82F6]"
          />
          <span>Flatten nested</span>
        </label>
      </div>

      {/* Split editor */}
      <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>
        <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
          {/* Mobile */}
          <div className="flex flex-col flex-1 md:hidden overflow-hidden">
            <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
              <InputToolbar
                onPaste={(text) => setInput(text)}
                onUpload={(text) => setInput(text)}
                onSample={() => setInput(getSampleJSON())}
                onClear={() => { setInput(""); setOutput(""); setIsValid(null); }}
              />
              <EditorPanel value={input} onChange={setInput} language="json" />
              <StatusBar value={input} isValid={isValid} errorMessage={errorMsg} />
            </div>
            <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
              <OutputToolbar value={output} filename="output.csv" isValid={isValid} isEmpty={!output} />
              <EditorPanel value={output} language="plaintext" readOnly />
              <StatusBar value={output} />
            </div>
          </div>

          {/* Desktop */}
          <div className="hidden md:flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
            <SplitPane
              left={
                <div className="flex flex-col h-full overflow-hidden">
                  <InputToolbar
                    onPaste={(text) => setInput(text)}
                    onUpload={(text) => setInput(text)}
                    onSample={() => setInput(getSampleJSON())}
                    onClear={() => { setInput(""); setOutput(""); setIsValid(null); }}
                  />
                  <EditorPanel value={input} onChange={setInput} language="json" placeholder="Paste JSON to convert..." />
                  <StatusBar value={input} isValid={isValid} errorMessage={errorMsg} />
                </div>
              }
              right={
                <div className="flex flex-col h-full overflow-hidden">
                  <OutputToolbar value={output} filename="output.csv" isValid={isValid} isEmpty={!output} />
                  <EditorPanel value={output} language="plaintext" readOnly placeholder="CSV output will appear here..." />
                  <StatusBar value={output} />
                </div>
              }
            />
          </div>
        </div>

        {/* Preview table */}
        {previewHeaders.length > 0 && previewRows.length > 0 && (
          <div
            className="shrink-0 overflow-auto"
            style={{
              maxHeight: "180px",
              borderTop: "1px solid var(--border)",
              background: "var(--surface)",
            }}
          >
            <div className="px-3 py-1.5 text-[11px] font-medium text-[var(--text-muted)] border-b border-[var(--border)]">
              Preview (first {previewRows.length} rows)
            </div>
            <div className="overflow-auto">
              <table className="w-full text-[11px] font-mono">
                <thead>
                  <tr style={{ background: "var(--surface-elevated)" }}>
                    {previewHeaders.map((h, i) => (
                      <th
                        key={i}
                        className="px-3 py-1.5 text-left font-medium text-[var(--text-secondary)] whitespace-nowrap"
                        style={{ borderBottom: "1px solid var(--border)" }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewRows.map((row, i) => (
                    <tr
                      key={i}
                      style={{ borderBottom: "1px solid var(--border)" }}
                      className="hover:bg-[var(--surface-elevated)]"
                    >
                      {previewHeaders.map((_, j) => (
                        <td
                          key={j}
                          className="px-3 py-1 text-[var(--text-secondary)] whitespace-nowrap max-w-[200px] truncate"
                        >
                          {row[j] || ""}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
