"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useEffect, useState, useRef, useCallback } from "react";
import { Braces, Sparkles, Clipboard, Upload, FileJson } from "lucide-react";
import toast from "react-hot-toast";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => <EditorSkeleton />,
});

/* ─── Skeleton ──────────────────────────────────────────────────────────── */
function EditorSkeleton() {
  const lines = [
    { w: "60%", indent: 0 }, { w: "80%", indent: 1 }, { w: "45%", indent: 2 },
    { w: "70%", indent: 2 }, { w: "55%", indent: 1 }, { w: "40%", indent: 0 },
  ];
  return (
    <div
      className="flex-1 flex flex-col overflow-hidden dot-grid"
      style={{ minHeight: 0, background: "var(--editor-bg)", padding: "16px 0" }}
    >
      {/* Fake gutter */}
      <div className="flex" style={{ paddingLeft: "12px" }}>
        <div className="flex flex-col gap-[14px] mr-4" style={{ minWidth: "28px" }}>
          {lines.map((_, i) => (
            <div key={i} className="shimmer rounded" style={{ width: "16px", height: "13px", opacity: 0.4 }} />
          ))}
        </div>
        <div className="flex flex-col gap-[14px] flex-1">
          {lines.map((line, i) => (
            <div
              key={i}
              className="shimmer rounded"
              style={{ width: line.w, height: "13px", marginLeft: `${line.indent * 20}px` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Empty states ──────────────────────────────────────────────────────── */
function InputEmptyState({ onPaste, onUpload, onSample }) {
  const fileRef = useRef(null);

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) onPaste?.(text);
    } catch {
      toast.error("Clipboard access denied. Please paste manually.");
    }
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onUpload?.(ev.target.result);
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 pointer-events-none z-10 dot-grid">
      <Braces size={48} className="text-[#3B82F6]" style={{ opacity: 0.35 }} />
      <div className="text-center">
        <p className="text-[15px] text-[#64748B] mb-1">Paste your JSON here</p>
        <p className="text-[13px] text-[#334155]">or drag &amp; drop a file</p>
      </div>
      <div className="flex items-center gap-2 pointer-events-auto">
        <button
          onClick={handlePaste}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] text-[#475569] border border-[#1E293B] hover:text-[#94A3B8] hover:border-[#334155] cursor-pointer transition-colors"
        >
          <Clipboard size={11} /> Paste
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] text-[#475569] border border-[#1E293B] hover:text-[#94A3B8] hover:border-[#334155] cursor-pointer transition-colors"
        >
          <Upload size={11} /> Upload file
        </button>
        <button
          onClick={onSample}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] text-[#475569] border border-[#1E293B] hover:text-[#94A3B8] hover:border-[#334155] cursor-pointer transition-colors"
        >
          <FileJson size={11} /> Load sample
        </button>
      </div>
      <p className="text-[11px] text-[#1E293B]">Press Ctrl+V to paste</p>
      <input ref={fileRef} type="file" accept=".json,.txt,.yaml,.yml,.csv" className="hidden" onChange={handleFile} />
    </div>
  );
}

function OutputEmptyState() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none z-10 dot-grid">
      <Sparkles size={48} className="text-[#8B5CF6] spin-slow" style={{ opacity: 0.25 }} />
      <div className="text-center">
        <p className="text-[14px] text-[#475569]">Formatted output will appear here</p>
        <p className="text-[12px] text-[#334155] mt-1">Results update as you type</p>
      </div>
    </div>
  );
}

/* ─── Main EditorPanel ──────────────────────────────────────────────────── */
export function EditorPanel({
  value,
  onChange,
  language = "json",
  readOnly = false,
  isValid = null,
  shake = false,
  // Empty state callbacks (input panels only)
  onEmptyPaste,
  onEmptyUpload,
  onEmptySample,
  height,
}) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const panelRef = useRef(null);
  const editorRef = useRef(null); // Monaco editor instance

  useEffect(() => { setMounted(true); }, []);

  // When Monaco editor mounts, attach a wheel listener so that when the
  // editor content is fully scrolled (top or bottom), the wheel event
  // propagates to the page — allowing the user to scroll past the editor
  // to reach the SEO content below.
  function handleEditorMount(editor) {
    editorRef.current = editor;

    const domNode = editor.getDomNode();
    if (!domNode) return;

    domNode.addEventListener("wheel", (e) => {
      const scrollable = editor.getScrollTop !== undefined;
      if (!scrollable) return;

      const scrollTop = editor.getScrollTop();
      const scrollHeight = editor.getScrollHeight();
      const clientHeight = domNode.clientHeight;

      const atTop    = scrollTop <= 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 2; // 2px tolerance

      // If scrolling down and at bottom, or scrolling up and at top → let page scroll
      if ((e.deltaY > 0 && atBottom) || (e.deltaY < 0 && atTop)) {
        // Don't prevent default — let the event bubble to the page
        return;
      }
      // Otherwise Monaco handles it — stop page from also scrolling
      e.stopPropagation();
    }, { passive: true });
  }

  const monacoTheme = theme === "dark" ? "Jsonix-dark" : "Jsonix-light";

  function handleEditorWillMount(monaco) {
    monaco.editor.defineTheme("Jsonix-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "string.key.json",        foreground: "7DD3FC" },
        { token: "string.value.json",      foreground: "A3E635" },
        { token: "number.json",            foreground: "FB923C" },
        { token: "keyword.json",           foreground: "C084FC" },
        { token: "delimiter.bracket.json", foreground: "94A3B8" },
      ],
      colors: {
        "editor.background":                  "#0D0F12",
        "editor.foreground":                  "#E2E8F0",
        "editorGutter.background":            "#090B0E",
        "editorLineNumber.foreground":        "#334155",
        "editorLineNumber.activeForeground":  "#64748B",
        "editorCursor.foreground":            "#3B82F6",
        "editor.selectionBackground":         "#3B82F620",
        "editor.inactiveSelectionBackground": "#3B82F610",
        "editor.lineHighlightBackground":     "#13161B",
        "editor.lineHighlightBorder":         "#1E293B",
        "editorBracketMatch.background":      "#3B82F620",
        "editorBracketMatch.border":          "#3B82F680",
        "editorIndentGuide.background1":      "#1E293B",
        "editorIndentGuide.activeBackground1":"#334155",
        "scrollbar.shadow":                   "#00000000",
        "scrollbarSlider.background":         "#1E293B",
        "scrollbarSlider.hoverBackground":    "#334155",
        "scrollbarSlider.activeBackground":   "#475569",
        "editorOverviewRuler.border":         "#00000000",
      },
    });

    monaco.editor.defineTheme("Jsonix-light", {
      base: "vs",
      inherit: true,
      rules: [
        { token: "string.key.json",        foreground: "2563EB" },
        { token: "string.value.json",      foreground: "16A34A" },
        { token: "number.json",            foreground: "EA580C" },
        { token: "keyword.json",           foreground: "7C3AED" },
        { token: "delimiter.bracket.json", foreground: "64748B" },
      ],
      colors: {
        "editor.background":                  "#FAFAFA",
        "editor.foreground":                  "#0F172A",
        "editorGutter.background":            "#F1F5F9",
        "editorLineNumber.foreground":        "#CBD5E1",
        "editorLineNumber.activeForeground":  "#64748B",
        "editorCursor.foreground":            "#3B82F6",
        "editor.selectionBackground":         "#3B82F620",
        "editor.lineHighlightBackground":     "#F1F5F9",
        "editor.lineHighlightBorder":         "#E2E8F0",
        "editorIndentGuide.background1":      "#E2E8F0",
        "editorIndentGuide.activeBackground1":"#CBD5E1",
        "scrollbarSlider.background":         "#E2E8F080",
        "scrollbarSlider.hoverBackground":    "#CBD5E1",
        "editorOverviewRuler.border":         "#00000000",
      },
    });
  }

  // Drag and drop
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    if (!panelRef.current?.contains(e.relatedTarget)) {
      setIsDragOver(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (readOnly) return;
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      onChange?.(text);
      toast.success(`✓ File loaded — ${text.length.toLocaleString()} chars`);
    };
    reader.readAsText(file);
  }, [readOnly, onChange]);

  const isEmpty = !value;
  const showInputEmpty = isEmpty && !readOnly && (onEmptyPaste || onEmptyUpload || onEmptySample);
  const showOutputEmpty = isEmpty && readOnly;

  if (!mounted) return <EditorSkeleton />;

  return (
    <div
      ref={panelRef}
      className={shake ? "shake" : ""}
      style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minHeight: 0, height: height || "100%", position: "relative" }}
      onDragOver={!readOnly ? handleDragOver : undefined}
      onDragLeave={!readOnly ? handleDragLeave : undefined}
      onDrop={!readOnly ? handleDrop : undefined}
    >
      {/* Drag overlay */}
      {isDragOver && (
        <div
          className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 pointer-events-none"
          style={{
            background: "rgba(59,130,246,0.04)",
            border: "2px dashed #3B82F6",
            boxShadow: "0 0 0 4px rgba(59,130,246,0.08) inset",
          }}
        >
          <Upload size={36} className="text-[#3B82F6]" style={{ opacity: 0.7 }} />
          <p className="text-[14px] font-medium text-[#3B82F6]">Drop your JSON file</p>
        </div>
      )}

      {/* Empty states */}
      {showInputEmpty && (
        <InputEmptyState
          onPaste={onEmptyPaste}
          onUpload={onEmptyUpload}
          onSample={onEmptySample}
        />
      )}
      {showOutputEmpty && <OutputEmptyState />}

      <div className="relative flex-1" style={{ minHeight: 0 }}>
        <MonacoEditor
          height="100%"
          language={language}
          value={value}
          theme={monacoTheme}
          beforeMount={handleEditorWillMount}
          onMount={handleEditorMount}
          onChange={readOnly ? undefined : onChange}
          options={{
            readOnly,
            fontSize: 13.5,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            fontLigatures: true,
            lineHeight: 22,
            letterSpacing: 0.3,
            padding: { top: 16, bottom: 16 },
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            cursorStyle: "line",
            cursorWidth: 2,
            smoothScrolling: true,
            scrollBeyondLastLine: false,
            minimap: { enabled: false },
            lineNumbers: "on",
            lineNumbersMinChars: 3,
            glyphMargin: false,
            renderLineHighlight: "all",
            renderLineHighlightOnlyWhenFocus: false,
            bracketPairColorization: { enabled: true },
            guides: { bracketPairs: true, indentation: true },
            folding: true,
            foldingHighlight: true,
            showFoldingControls: "always",
            wordWrap: "on",
            automaticLayout: true,
            tabSize: 2,
            insertSpaces: true,
            renderWhitespace: "none",
            contextmenu: true,
            mouseWheelZoom: false,
            scrollbar: {
              verticalScrollbarSize: 6,
              horizontalScrollbarSize: 6,
              useShadows: false,
            },
            overviewRulerBorder: false,
            overviewRulerLanes: 0,
            hideCursorInOverviewRuler: true,
            occurrencesHighlight: "singleFile",
          }}
        />
      </div>
    </div>
  );
}
