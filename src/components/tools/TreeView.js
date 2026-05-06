"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import {
  ChevronRight, ChevronDown,
  Folder, FolderOpen, List, Copy, Search,
} from "lucide-react";
import { SplitPane } from "@/components/editor/SplitPane";
import { EditorPanel } from "@/components/editor/EditorPanel";
import { InputToolbar } from "@/components/editor/EditorToolbar";
import { StatusBar } from "@/components/editor/StatusBar";
import { getSampleJSON } from "@/lib/json-utils";
import toast from "react-hot-toast";

/* ─── TreeNode ──────────────────────────────────────────────────────────── */
function TreeNode({ nodeKey, value, path, depth, expandAll, collapseAll, searchTerm }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const isObject = value !== null && typeof value === "object" && !Array.isArray(value);
  const isArray = Array.isArray(value);
  const isExpandable = isObject || isArray;

  useEffect(() => { if (expandAll   > 0) setExpanded(true);  }, [expandAll]);
  useEffect(() => { if (collapseAll > 0) setExpanded(false); }, [collapseAll]);

  useEffect(() => {
    if (searchTerm && matchesSearch(value, searchTerm)) setExpanded(true);
  }, [searchTerm, value]);

  function matchesSearch(val, term) {
    if (!term) return false;
    const lower = term.toLowerCase();
    if (typeof val === "string")  return val.toLowerCase().includes(lower);
    if (typeof val === "number" || typeof val === "boolean") return String(val).includes(lower);
    if (val === null) return "null".includes(lower);
    if (typeof val === "object") {
      return Object.keys(val).some(
        (k) => k.toLowerCase().includes(lower) || matchesSearch(val[k], term)
      );
    }
    return false;
  }

  function copyPath() {
    navigator.clipboard.writeText(path).then(() => toast.success(`Copied: ${path}`));
  }

  const keyHighlighted =
    searchTerm && nodeKey != null &&
    String(nodeKey).toLowerCase().includes(searchTerm.toLowerCase());

  const valueHighlighted =
    searchTerm && !isExpandable &&
    String(value).toLowerCase().includes(searchTerm.toLowerCase());

  function renderValue() {
    if (value === null) return <span className="text-[var(--text-muted)] italic">null</span>;
    if (typeof value === "boolean")
      return <span className={value ? "text-[#10B981]" : "text-[#EF4444]"}>{String(value)}</span>;
    if (typeof value === "number")
      return <span className="text-[#F59E0B]">{value}</span>;
    if (typeof value === "string") {
      const display = value.length > 80 ? `"${value.slice(0, 80)}…"` : `"${value}"`;
      return (
        <span className={valueHighlighted ? "bg-[#F59E0B]/20 rounded text-[#86EFAC]" : "text-[#86EFAC]"}>
          {display}
        </span>
      );
    }
    return null;
  }

  const indent = depth * 16;

  return (
    <div>
      <div
        className="flex items-center group hover:bg-[var(--surface-elevated)] cursor-pointer"
        style={{ paddingLeft: `${indent + 4}px`, paddingRight: "8px", minHeight: "24px" }}
        onClick={() => isExpandable && setExpanded((v) => !v)}
      >
        <span className="w-4 shrink-0 text-[var(--text-muted)]">
          {isExpandable ? (expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />) : null}
        </span>
        <span className="w-4 shrink-0 text-[var(--text-muted)] mr-1">
          {isObject
            ? (expanded ? <FolderOpen size={12} className="text-[#F59E0B]" /> : <Folder size={12} className="text-[#F59E0B]" />)
            : isArray ? <List size={12} className="text-[#3B82F6]" /> : null}
        </span>

        {nodeKey != null && (
          <span className={`text-[#93C5FD] font-medium mr-1 text-[12px] ${keyHighlighted ? "bg-[#F59E0B]/20 rounded px-0.5" : ""}`}>
            {nodeKey}
          </span>
        )}
        {nodeKey != null && <span className="text-[var(--text-muted)] mr-1.5 text-[12px]">:</span>}

        <span className="text-[12px] font-mono">
          {isObject && (
            <span className="text-[var(--text-muted)]">
              {"{"}
              {!expanded && <span className="text-[11px] ml-1">{Object.keys(value).length} keys</span>}
              {!expanded && "}"}
            </span>
          )}
          {isArray && (
            <span className="text-[var(--text-muted)]">
              {"["}
              {!expanded && <span className="text-[11px] ml-1">{value.length} items</span>}
              {!expanded && "]"}
            </span>
          )}
          {!isExpandable && renderValue()}
        </span>

        <button
          onClick={(e) => { e.stopPropagation(); copyPath(); }}
          className="ml-auto opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
          title={`Copy path: ${path}`}
        >
          <Copy size={10} />
        </button>
      </div>

      {isExpandable && expanded && (
        <div>
          {isObject && Object.keys(value).map((k) => (
            <TreeNode key={k} nodeKey={k} value={value[k]}
              path={path ? `${path}.${k}` : k} depth={depth + 1}
              expandAll={expandAll} collapseAll={collapseAll} searchTerm={searchTerm} />
          ))}
          {isArray && value.map((item, i) => (
            <TreeNode key={i} nodeKey={i} value={item}
              path={`${path}[${i}]`} depth={depth + 1}
              expandAll={expandAll} collapseAll={collapseAll} searchTerm={searchTerm} />
          ))}
          <div
            className="text-[var(--text-muted)] text-[12px] font-mono"
            style={{ paddingLeft: `${indent + 24}px`, minHeight: "20px", display: "flex", alignItems: "center" }}
          >
            {isObject ? "}" : "]"}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── TreeViewTool ──────────────────────────────────────────────────────── */
export function TreeViewTool() {
  const [input, setInput]       = useState("");
  const [parsed, setParsed]     = useState(null);
  const [error, setError]       = useState("");
  const [searchTerm, setSearch] = useState("");
  const [expandAll, setExpand]  = useState(0);
  const [collapseAll, setCollapse] = useState(0);
  const debounceRef = useRef(null);

  const processInput = useCallback((value) => {
    if (!value.trim()) { setParsed(null); setError(""); return; }
    try   { setParsed(JSON.parse(value)); setError(""); }
    catch (e) { setParsed(null); setError(e.message); }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => processInput(input), 300);
    return () => clearTimeout(debounceRef.current);
  }, [input, processInput]);

  useEffect(() => {
    function handleKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setInput(""); setParsed(null); setError("");
        toast("Cleared", { duration: 1000 });
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const isValid = input.trim() ? (error ? false : parsed !== null ? true : null) : null;

  /* ── Right panel: controls + tree ── */
  const RightPanel = (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Controls toolbar */}
      <div
        className="flex items-center gap-2 px-3 shrink-0"
        style={{
          height: "40px",
          background: "var(--surface-elevated)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        {/* Search */}
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <Search size={12} className="text-[var(--text-muted)] shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search keys and values…"
            className="flex-1 min-w-0 bg-transparent text-[12px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
          />
        </div>
        <div className="w-px h-4 bg-[var(--border)] shrink-0" />
        <button
          onClick={() => setExpand((v) => v + 1)}
          className="text-[11px] px-2 py-1 rounded-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)] cursor-pointer whitespace-nowrap shrink-0"
        >
          Expand All
        </button>
        <button
          onClick={() => setCollapse((v) => v + 1)}
          className="text-[11px] px-2 py-1 rounded-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)] cursor-pointer whitespace-nowrap shrink-0"
        >
          Collapse All
        </button>
      </div>

      {/* Tree output */}
      <div className="flex-1 overflow-auto" style={{ background: "var(--surface)", minHeight: 0 }}>
        {!input.trim() && (
          <div className="flex items-center justify-center h-full dot-grid">
            <div className="text-[13px] text-[var(--text-muted)] bg-[var(--surface)] px-4 py-2 rounded-sm border border-[var(--border)]">
              Paste JSON on the left to visualize
            </div>
          </div>
        )}

        {error && (
          <div className="p-4">
            <div className="flex items-center gap-2 p-3 rounded-sm text-[13px]"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#EF4444" }}>
              <span>✗</span>
              <span>Invalid JSON: {error}</span>
            </div>
          </div>
        )}

        {parsed !== null && (
          <div className="py-2">
            <TreeNode
              nodeKey={null} value={parsed} path="" depth={0}
              expandAll={expandAll} collapseAll={collapseAll} searchTerm={searchTerm}
            />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 54px)", overflow: "hidden" }}>

      {/* Mobile: stacked */}
      <div className="flex flex-col flex-1 md:hidden overflow-hidden">
        <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
          <InputToolbar
            label="JSON INPUT"
            onPaste={(text) => setInput(text)}
            onUpload={(text) => setInput(text)}
            onSample={() => setInput(getSampleJSON())}
            onClear={() => { setInput(""); setParsed(null); setError(""); }}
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
          <StatusBar value={input} isValid={isValid} errorMessage={error} />
        </div>
        <div className="flex flex-col overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>
          {RightPanel}
        </div>
      </div>

      {/* Desktop: side by side */}
      <div className="hidden md:flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        <SplitPane
          left={
            <div className="flex flex-col h-full overflow-hidden">
              <InputToolbar
                label="JSON INPUT"
                onPaste={(text) => setInput(text)}
                onUpload={(text) => setInput(text)}
                onSample={() => setInput(getSampleJSON())}
                onClear={() => { setInput(""); setParsed(null); setError(""); }}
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
              <StatusBar value={input} isValid={isValid} errorMessage={error} />
            </div>
          }
          right={RightPanel}
        />
      </div>
    </div>
  );
}
