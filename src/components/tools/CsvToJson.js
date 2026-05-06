"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { SplitPane } from "@/components/editor/SplitPane";
import { EditorPanel } from "@/components/editor/EditorPanel";
import { InputToolbar, OutputToolbar } from "@/components/editor/EditorToolbar";
import { StatusBar } from "@/components/editor/StatusBar";
import { csvToJSON } from "@/lib/json-utils";

const SAMPLE_CSV = `name,age,city,active,score
Alice,30,New York,true,95.5
Bob,25,San Francisco,false,87.2
Charlie,35,Chicago,true,92.0
Diana,28,Boston,true,88.7
Eve,32,Seattle,false,79.3`;

export function CsvToJsonTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [isValid, setIsValid] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [firstRowHeaders, setFirstRowHeaders] = useState(true);
  const [autoDetectTypes, setAutoDetectTypes] = useState(true);
  const debounceRef = useRef(null);

  const processInput = useCallback(
    (value, headers, autoDetect) => {
      if (!value.trim()) {
        setOutput("");
        setIsValid(null);
        setErrorMsg("");
        return;
      }

      const { result, error } = csvToJSON(value, headers, autoDetect);
      if (error) {
        setOutput("");
        setIsValid(false);
        setErrorMsg(error);
      } else {
        setOutput(result);
        setIsValid(true);
        setErrorMsg("");
      }
    },
    []
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(
      () => processInput(input, firstRowHeaders, autoDetectTypes),
      300
    );
    return () => clearTimeout(debounceRef.current);
  }, [input, firstRowHeaders, autoDetectTypes, processInput]);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e) {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === "k") {
        e.preventDefault();
        setInput("");
        setOutput("");
        setIsValid(null);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 54px)", overflow: "hidden" }}>
      {/* Options */}
      <div
        className="flex items-center gap-4 px-3 shrink-0"
        style={{
          height: "32px",
          background: "var(--surface)",
          borderBottom: "1px solid var(--border)",
          fontSize: "12px",
          color: "var(--text-secondary)",
        }}
      >
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={firstRowHeaders}
            onChange={(e) => setFirstRowHeaders(e.target.checked)}
            className="w-3 h-3 accent-[#3B82F6]"
          />
          <span>First row as headers</span>
        </label>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={autoDetectTypes}
            onChange={(e) => setAutoDetectTypes(e.target.checked)}
            className="w-3 h-3 accent-[#3B82F6]"
          />
          <span>Auto-detect types</span>
        </label>
      </div>

      {/* Split editor */}
      <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
          {/* Mobile */}
          <div className="flex flex-col flex-1 md:hidden overflow-hidden">
            <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
              <InputToolbar
                label="CSV INPUT"
                onPaste={(text) => setInput(text)}
                onUpload={(text) => setInput(text)}
                onSample={() => setInput(SAMPLE_CSV)}
                onClear={() => { setInput(""); setOutput(""); setIsValid(null); }}
              />
              <EditorPanel value={input} onChange={setInput} language="plaintext" />
              <StatusBar value={input} isValid={isValid} errorMessage={errorMsg} />
            </div>
            <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
              <OutputToolbar value={output} filename="output.json" isValid={isValid} isEmpty={!output} />
              <EditorPanel value={output} language="json" readOnly />
              <StatusBar value={output} isValid={isValid} />
            </div>
          </div>

        {/* Desktop */}
        <div className="hidden md:flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
          <SplitPane
            left={
              <div className="flex flex-col h-full overflow-hidden">
                <InputToolbar
                  label="CSV INPUT"
                  onPaste={(text) => setInput(text)}
                  onUpload={(text) => setInput(text)}
                  onSample={() => setInput(SAMPLE_CSV)}
                  onClear={() => { setInput(""); setOutput(""); setIsValid(null); }}
                />
                <EditorPanel
                  value={input}
                  onChange={setInput}
                  language="plaintext"
                  placeholder="Paste CSV data here..."
                />
                <StatusBar value={input} isValid={isValid} errorMessage={errorMsg} />
              </div>
            }
            right={
              <div className="flex flex-col h-full overflow-hidden">
                <OutputToolbar value={output} filename="output.json" isValid={isValid} isEmpty={!output} />
                <EditorPanel
                  value={output}
                  language="json"
                  readOnly
                  isValid={isValid}
                  placeholder="JSON output will appear here..."
                />
                <StatusBar value={output} isValid={isValid} />
              </div>
            }
          />
        </div>
      </div>
    </div>
  );
}
