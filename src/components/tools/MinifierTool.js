"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { SplitPane } from "@/components/editor/SplitPane";
import { EditorPanel } from "@/components/editor/EditorPanel";
import { InputToolbar, OutputToolbar } from "@/components/editor/EditorToolbar";
import { StatusBar } from "@/components/editor/StatusBar";
import { minifyJSON, formatFileSize, getSampleJSON } from "@/lib/json-utils";
import toast from "react-hot-toast";

export function MinifierTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [isValid, setIsValid] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [stats, setStats] = useState(null);
  const [shake, setShake] = useState(false);
  const debounceRef = useRef(null);

  const processInput = useCallback((value) => {
    if (!value.trim()) {
      setOutput("");
      setIsValid(null);
      setErrorMsg("");
      setStats(null);
      return;
    }

    const result = minifyJSON(value);
    if (result.error) {
      setOutput("");
      setIsValid(false);
      setErrorMsg(result.error);
      setStats(null);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } else {
      setOutput(result.result);
      setIsValid(true);
      setErrorMsg("");
      setStats({
        originalSize: result.originalSize,
        minifiedSize: result.minifiedSize,
        savings: result.savings,
      });
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => processInput(input), 300);
    return () => clearTimeout(debounceRef.current);
  }, [input, processInput]);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e) {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.shiftKey && e.key === "M") {
        e.preventDefault();
        processInput(input);
        toast.success("Minified!");
      }
      if (mod && e.shiftKey && e.key === "C") {
        e.preventDefault();
        if (output) navigator.clipboard.writeText(output).then(() => toast.success("Copied!"));
      }
      if (mod && e.key === "k") {
        e.preventDefault();
        setInput("");
        setOutput("");
        setIsValid(null);
        setStats(null);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [input, output, processInput]);

  function handleClear() {
    setInput("");
    setOutput("");
    setIsValid(null);
    setErrorMsg("");
    setStats(null);
  }

  return (
    <div
      className="flex flex-col"
      style={{ height: "calc(100vh - 54px)", overflow: "hidden" }}
    >
      {/* Stats bar */}
      {stats && (
        <div
          className="flex items-center gap-4 px-4 shrink-0"
          style={{
            height: "40px",
            background: "var(--surface)",
            borderBottom: "1px solid var(--border)",
            fontSize: "12px",
          }}
        >
          <span className="text-[var(--text-secondary)]">
            Original:{" "}
            <span className="font-semibold text-[var(--text-primary)]">
              {formatFileSize(stats.originalSize)}
            </span>
          </span>
          <span className="text-[var(--text-muted)]">→</span>
          <span className="text-[var(--text-secondary)]">
            Minified:{" "}
            <span className="font-semibold text-[var(--text-primary)]">
              {formatFileSize(stats.minifiedSize)}
            </span>
          </span>
          <span className="text-[var(--text-muted)]">→</span>
          <span className="text-[#10B981] font-semibold">
            {stats.savings}% smaller
          </span>
          {/* Progress bar */}
          <div className="flex-1 max-w-[200px]">
            <div
              className="h-1.5 rounded-full overflow-hidden"
              style={{ background: "var(--border)" }}
            >
              <div
                className="h-full rounded-full bg-[#10B981]"
                style={{
                  width: `${stats.savings}%`,
                  transition: "width 0.3s ease",
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Split editor */}
      <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
        {/* Mobile */}
        <div className="flex flex-col flex-1 md:hidden overflow-hidden">
          <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
            <InputToolbar
              onPaste={(text) => setInput(text)}
              onUpload={(text) => setInput(text)}
              onSample={() => setInput(getSampleJSON())}
              onClear={handleClear}
            />
            <EditorPanel value={input} onChange={setInput} language="json" />
            <StatusBar value={input} isValid={isValid} errorMessage={errorMsg} />
          </div>
          <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
            <OutputToolbar value={output} filename="minified.json" isValid={isValid} isEmpty={!output} />
            <EditorPanel value={output} language="json" readOnly isValid={isValid} shake={shake} />
            <StatusBar value={output} isValid={isValid} errorMessage={errorMsg} />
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
                  onClear={handleClear}
                />
                <EditorPanel
                  value={input}
                  onChange={setInput}
                  language="json"
                  placeholder="Paste JSON to minify..."
                />
                <StatusBar value={input} isValid={isValid} errorMessage={errorMsg} />
              </div>
            }
            right={
              <div className="flex flex-col h-full overflow-hidden">
                <OutputToolbar
                  value={output}
                  filename="minified.json"
                  isValid={isValid}
                  isEmpty={!output}
                />
                <EditorPanel
                  value={output}
                  language="json"
                  readOnly
                  isValid={isValid}
                  shake={shake}
                  placeholder="Minified JSON will appear here..."
                />
                <StatusBar value={output} isValid={isValid} errorMessage={errorMsg} />
              </div>
            }
          />
        </div>
      </div>
    </div>
  );
}
