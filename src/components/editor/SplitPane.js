"use client";

import { useState, useRef, useCallback, useEffect } from "react";

/* ─── Drag handle ───────────────────────────────────────────────────────── */
function DragHandle({ onMouseDown, isDragging }) {
  return (
    <div
      onMouseDown={onMouseDown}
      className="shrink-0 relative flex items-center justify-center cursor-col-resize group"
      style={{
        width: "4px",
        background: isDragging ? "rgba(59,130,246,0.4)" : "rgba(255,255,255,0.04)",
        borderLeft: "1px solid rgba(255,255,255,0.06)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        transition: "background 200ms ease",
      }}
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize panels"
    >
      {/* Center pill indicator */}
      <div
        className="absolute rounded-full"
        style={{
          width: "2px",
          height: isDragging ? "40px" : "20px",
          background: isDragging ? "#3B82F6" : "rgba(255,255,255,0.15)",
          transition: "all 200ms ease",
          opacity: isDragging ? 1 : 0.6,
        }}
      />
      {/* Hover expand */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100"
        style={{
          background: "rgba(59,130,246,0.15)",
          transition: "opacity 200ms ease",
        }}
      />
    </div>
  );
}

/* ─── SplitPane ─────────────────────────────────────────────────────────── */
export function SplitPane({ left, right, minWidth = 200 }) {
  const containerRef = useRef(null);
  const [splitPercent, setSplitPercent] = useState(50);
  const isDragging = useRef(false);
  const [dragging, setDragging] = useState(false);

  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    isDragging.current = true;
    setDragging(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!isDragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const total = rect.width;
    const minPct = (minWidth / total) * 100;
    const pct = Math.min(Math.max((x / total) * 100, minPct), 100 - minPct);
    setSplitPercent(pct);
  }, [minWidth]);

  const handleMouseUp = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;
    setDragging(false);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return (
    <div ref={containerRef} className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
      <div className="flex flex-col overflow-hidden" style={{ width: `${splitPercent}%`, minWidth: `${minWidth}px` }}>
        {left}
      </div>
      <DragHandle onMouseDown={handleMouseDown} isDragging={dragging} />
      <div className="flex flex-col overflow-hidden flex-1" style={{ minWidth: `${minWidth}px` }}>
        {right}
      </div>
    </div>
  );
}

/* ─── ThreePaneSplit ────────────────────────────────────────────────────── */
export function ThreePaneSplit({ left, middle, right, minWidth = 150 }) {
  const containerRef = useRef(null);
  const [leftPct, setLeftPct] = useState(33.33);
  const [middlePct, setMiddlePct] = useState(33.33);
  const dragging = useRef(null);
  const [activeDivider, setActiveDivider] = useState(null);

  const handleMouseDown = useCallback((divider) => (e) => {
    e.preventDefault();
    dragging.current = divider;
    setActiveDivider(divider);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!dragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const total = rect.width;
    const minPct = (minWidth / total) * 100;
    if (dragging.current === "left") {
      setLeftPct(Math.min(Math.max((x / total) * 100, minPct), 100 - middlePct - minPct));
    } else {
      const newEnd = Math.min(Math.max((x / total) * 100, leftPct + minPct), 100 - minPct);
      setMiddlePct(newEnd - leftPct);
    }
  }, [leftPct, middlePct, minWidth]);

  const handleMouseUp = useCallback(() => {
    if (!dragging.current) return;
    dragging.current = null;
    setActiveDivider(null);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return (
    <div ref={containerRef} className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
      <div className="flex flex-col overflow-hidden" style={{ width: `${leftPct}%`, minWidth: `${minWidth}px` }}>{left}</div>
      <DragHandle onMouseDown={handleMouseDown("left")} isDragging={activeDivider === "left"} />
      <div className="flex flex-col overflow-hidden" style={{ width: `${middlePct}%`, minWidth: `${minWidth}px` }}>{middle}</div>
      <DragHandle onMouseDown={handleMouseDown("right")} isDragging={activeDivider === "right"} />
      <div className="flex flex-col overflow-hidden flex-1" style={{ minWidth: `${minWidth}px` }}>{right}</div>
    </div>
  );
}
