"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";
import { Tooltip } from "./Tooltip";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return <div className="w-8 h-8 rounded-md" style={{ background: "rgba(255,255,255,0.04)" }} />;
  }

  const isDark = theme === "dark";

  function handleToggle() {
    setTheme(isDark ? "light" : "dark");
    setAnimKey((k) => k + 1);
  }

  return (
    <Tooltip content={isDark ? "Switch to light mode" : "Switch to dark mode"}>
      <button
        onClick={handleToggle}
        className="w-8 h-8 flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[rgba(255,255,255,0.06)] focus:outline-none cursor-pointer overflow-hidden"
        aria-label="Toggle theme"
      >
        <span key={animKey} className="rotate-in flex items-center justify-center">
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </span>
      </button>
    </Tooltip>
  );
}
