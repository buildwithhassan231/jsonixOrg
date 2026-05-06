"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { SplitPane } from "@/components/editor/SplitPane";
import { EditorPanel } from "@/components/editor/EditorPanel";
import { InputToolbar, OutputToolbar } from "@/components/editor/EditorToolbar";
import { StatusBar } from "@/components/editor/StatusBar";
import { formatJSON, getSampleJSON } from "@/lib/json-utils";
import toast from "react-hot-toast";

const LARGE_FILE_THRESHOLD = 500 * 1024; // 500 KB

export function FormatterTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [isValid, setIsValid] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [indentSize, setIndentSize] = useState(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [formatOnPaste, setFormatOnPaste] = useState(true);
  const [shake, setShake] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const debounceRef = useRef(null);

  const processInput = useCallback((value, indent, sort) => {
    if (!value.trim()) {
      setOutput(""); setIsValid(null); setErrorMsg(""); setIsProcessing(false); return;
    }
    const { result, error } = formatJSON(value, indent, sort);
    setIsProcessing(false);
    if (error) {
      setOutput(""); setIsValid(false); setErrorMsg(error);
      setShake(true); setTimeout(() => setShake(false), 400);
    } else {
      setOutput(result); setIsValid(true); setErrorMsg("");
    }
  }, []);

  function handleInputChange(value) {
    setInput(value);
    if (value && new Blob([value]).size > LARGE_FILE_THRESHOLD) {
      toast("Large file detected — formatting may take a moment", { icon: "⚠️", duration: 3000 });
    }
  }

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (input.trim()) setIsProcessing(true);
    debounceRef.current = setTimeout(() => processInput(input, indentSize, sortKeys), 300);
    return () => clearTimeout(debounceRef.current);
  }, [input, indentSize, sortKeys, processInput]);

  useEffect(() => {
    function handleKey(e) {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.shiftKey && e.key === "F") {
        e.preventDefault(); processInput(input, indentSize, sortKeys); toast.success("Formatted!");
      }
      if (mod && e.shiftKey && e.key === "M") {
        e.preventDefault();
        try { setOutput(JSON.stringify(JSON.parse(input))); toast.success("Minified!"); } catch {}
      }
      if (mod && e.shiftKey && e.key === "C") {
        e.preventDefault();
        if (output) navigator.clipboard.writeText(output).then(() => toast.success("✓ Copied to clipboard"));
      }
      if (mod && e.shiftKey && e.key === "S") {
        e.preventDefault(); handleInputChange(getSampleJSON());
      }
      if (mod && e.key === "k") {
        e.preventDefault(); setInput(""); setOutput(""); setIsValid(null); setErrorMsg("");
        toast("Cleared", { duration: 1000 });
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [input, output, indentSize, sortKeys, processInput]);

  function handlePaste(text) {
    if (formatOnPaste) {
      const { result } = formatJSON(text, indentSize, sortKeys);
      handleInputChange(result || text);
    } else {
      handleInputChange(text);
    }
  }

  function handleClear() {
    setInput(""); setOutput(""); setIsValid(null); setErrorMsg("");
    toast("Cleared", { duration: 1000 });
  }

  const inputToolbarProps = {
    onPaste: handlePaste,
    onUpload: handleInputChange,
    onSample: () => handleInputChange(getSampleJSON()),
    onClear: handleClear,
    showOptions: true,
    indentSize, onIndentChange: setIndentSize,
    sortKeys, onSortKeysChange: setSortKeys,
    formatOnPaste, onFormatOnPasteChange: setFormatOnPaste,
  };

  const inputEditorProps = {
    value: input,
    onChange: handleInputChange,
    language: "json",
    onEmptyPaste: handlePaste,
    onEmptyUpload: handleInputChange,
    onEmptySample: () => handleInputChange(getSampleJSON()),
  };

  const outputEditorProps = {
    value: output,
    language: "json",
    readOnly: true,
    isValid,
    shake,
  };

  // Exact viewport fill: 100vh minus the fixed topbar (54px = 2px accent + 52px bar)
  const editorH = "calc(100vh - 54px)";

  return (
    <div
      className="flex flex-col page-in"
      style={{ height: editorH, overflow: "hidden" }}
    >
      {/* Mobile — stacked, each panel takes exactly half the available height */}
      <div className="flex flex-col flex-1 md:hidden overflow-hidden">
        {/* Input panel: half height */}
        <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
          {/* On mobile hide indent/sort options — toolbar too narrow */}
          <InputToolbar
            onPaste={handlePaste}
            onUpload={handleInputChange}
            onSample={() => handleInputChange(getSampleJSON())}
            onClear={handleClear}
            showOptions={false}
          />
          <EditorPanel {...inputEditorProps} />
          <StatusBar value={input} isValid={isValid} errorMessage={errorMsg} indentSize={indentSize} onIndentChange={setIndentSize} />
        </div>
        {/* Output panel: half height */}
        <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
          <OutputToolbar value={output} filename="formatted.json" isValid={isValid} isEmpty={!output} isProcessing={isProcessing} />
          <EditorPanel {...outputEditorProps} />
          <StatusBar value={output} isValid={isValid} errorMessage={errorMsg} indentSize={indentSize} onIndentChange={setIndentSize} />
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden md:flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        <SplitPane
          left={
            <div className="flex flex-col h-full overflow-hidden">
              <InputToolbar {...inputToolbarProps} />
              <EditorPanel {...inputEditorProps} />
              <StatusBar value={input} isValid={isValid} errorMessage={errorMsg} indentSize={indentSize} onIndentChange={setIndentSize} />
            </div>
          }
          right={
            <div className="flex flex-col h-full overflow-hidden">
              <OutputToolbar value={output} filename="formatted.json" isValid={isValid} isEmpty={!output} isProcessing={isProcessing} />
              <EditorPanel {...outputEditorProps} />
              <StatusBar value={output} isValid={isValid} errorMessage={errorMsg} indentSize={indentSize} onIndentChange={setIndentSize} />
            </div>
          }
        />
      </div>
    </div>
  );
}
