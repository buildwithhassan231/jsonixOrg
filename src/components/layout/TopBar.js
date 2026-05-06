"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Menu, X, GitBranch, HelpCircle,
  Braces, CheckCircle, Minimize2, GitCompare,
  Table, FileJson, FileCode, FileJson2, Network,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { PrivacyBadge } from "@/components/ui/PrivacyBadge";
import { Tooltip } from "@/components/ui/Tooltip";
import { KeyboardShortcutsModal } from "@/components/layout/KeyboardShortcutsModal";
import { cn } from "@/lib/cn";

export const TOPBAR_HEIGHT = 52;

const tools = [
  { label: "Formatter",  href: "/formatter",    icon: Braces      },
  { label: "Validator",  href: "/validator",    icon: CheckCircle },
  { label: "Minifier",   href: "/minifier",     icon: Minimize2   },
  { label: "Diff",       href: "/diff",         icon: GitCompare  },
  { label: "JSON→CSV",   href: "/json-to-csv",  icon: Table       },
  { label: "CSV→JSON",   href: "/csv-to-json",  icon: FileJson    },
  { label: "JSON→YAML",  href: "/json-to-yaml", icon: FileCode    },
  { label: "YAML→JSON",  href: "/yaml-to-json", icon: FileJson2   },
  { label: "Tree View",  href: "/tree-view",    icon: Network     },
];

function NavLink({ tool, pathname }) {
  const isActive = pathname === tool.href || pathname.startsWith(tool.href + "/");
  const Icon = tool.icon;
  return (
    <Link
      href={tool.href}
      className={cn(
        "relative flex items-center gap-1.5 h-full px-3 text-[12.5px] font-medium no-underline whitespace-nowrap select-none",
        "transition-colors duration-150",
        isActive
          ? "text-[#3B82F6]"
          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      )}
    >
      {isActive && (
        <span className="absolute inset-x-1 inset-y-[8px] rounded-md bg-[var(--surface-elevated)] pointer-events-none" />
      )}
      {isActive && (
        <span className="absolute bottom-0 left-1 right-1 h-[2px] rounded-t-full bg-[#3B82F6] pointer-events-none" />
      )}
      <Icon size={13} className="relative z-10 shrink-0" />
      <span className="relative z-10">{tool.label}</span>
    </Link>
  );
}

function MobileNavLink({ tool, pathname, onClick }) {
  const isActive = pathname === tool.href;
  const Icon = tool.icon;
  return (
    <Link
      href={tool.href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-5 py-3.5 text-[14px] font-medium no-underline",
        "border-b border-[var(--border)]",
        isActive
          ? "text-[#3B82F6] bg-[rgba(59,130,246,0.06)] border-l-2 border-l-[#3B82F6]"
          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
      )}
    >
      <Icon size={16} className={isActive ? "text-[#3B82F6]" : "text-[var(--text-muted)]"} />
      <span>{tool.label}</span>
    </Link>
  );
}

export function TopBar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  useEffect(() => {
    function handleKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "/") {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setMobileOpen(false);
        setShortcutsOpen(false);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <>
      {/* 2px gradient accent line at very top */}
      <div className="fixed top-0 left-0 right-0 z-[60] h-[2px] gradient-line" />

      <header
        className="fixed left-0 right-0 z-50 flex items-center justify-between px-4 topbar-blur"
        style={{
          top: "2px",
          height: `${TOPBAR_HEIGHT}px`,
          background: "var(--topbar-bg)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        {/* LEFT: Logo */}
        <div className="flex items-center shrink-0">
          <Link
            href="/formatter"
            className="group flex items-center gap-2 no-underline"
          >
            <Braces
              size={20}
              className="text-[#3B82F6] group-hover:scale-110 transition-transform duration-200"
            />
            <span
              className="text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[#3B82F6] transition-colors duration-150"
              style={{ letterSpacing: "-0.02em" }}
            >
              Jsonix
            </span>
          </Link>
        </div>

        {/* CENTER: All tabs (desktop lg+) */}
        <nav className="hidden lg:flex items-center h-full mx-4" aria-label="Tools navigation">
          {tools.map((tool) => (
            <NavLink key={tool.href} tool={tool} pathname={pathname} />
          ))}
        </nav>

        {/* CENTER: First 5 + More (tablet md–lg) */}
        <nav className="hidden md:flex lg:hidden items-center h-full mx-2" aria-label="Tools navigation tablet">
          {tools.slice(0, 5).map((tool) => (
            <NavLink key={tool.href} tool={tool} pathname={pathname} />
          ))}
          <MoreDropdown tools={tools.slice(5)} pathname={pathname} />
        </nav>

        {/* RIGHT: Actions */}
        <div className="flex items-center gap-0.5 shrink-0">
          <PrivacyBadge />
          <div className="w-px h-4 bg-[var(--border)] mx-2" />
          <ThemeToggle />
          <Tooltip content="Keyboard shortcuts (Ctrl+/)">
            <button
              onClick={() => setShortcutsOpen(true)}
              className="hidden sm:flex w-8 h-8 items-center justify-center rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer focus:outline-none"
              aria-label="Keyboard shortcuts"
            >
              <HelpCircle size={16} />
            </button>
          </Tooltip>
          <Tooltip content="GitHub">
            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[rgba(255,255,255,0.06)] focus:outline-none"
              aria-label="GitHub"
            >
              <GitBranch size={16} />
            </a>
          </Tooltip>

          {/* Mobile hamburger */}
          <button
            className="md:hidden w-8 h-8 flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer focus:outline-none"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </header>

      {/* Mobile slide-out drawer from left */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden" style={{ top: `${TOPBAR_HEIGHT + 2}px` }}>
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <nav
            className="absolute top-0 left-0 bottom-0 overflow-y-auto"
            style={{
              width: "280px",
              background: "var(--surface)",
              borderRight: "1px solid var(--border)",
              transform: "translateX(0)",
            }}
          >
            <div className="px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Tools
              </span>
            </div>
            {tools.map((tool) => (
              <MobileNavLink
                key={tool.href}
                tool={tool}
                pathname={pathname}
                onClick={() => setMobileOpen(false)}
              />
            ))}
          </nav>
        </div>
      )}

      <KeyboardShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </>
  );
}

function MoreDropdown({ tools, pathname }) {
  const [open, setOpen] = useState(false);
  const hasActive = tools.some((t) => pathname === t.href);

  return (
    <div className="relative h-full flex items-center">
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "relative flex items-center h-full px-3 text-[12.5px] font-medium cursor-pointer select-none",
          hasActive ? "text-[#3B82F6]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        )}
      >
        {hasActive && <span className="absolute inset-x-1 inset-y-[8px] rounded-md bg-[var(--surface-elevated)] pointer-events-none" />}
        <span className="relative z-10">More ▾</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div
            className="absolute top-full right-0 z-20 min-w-[180px] shadow-2xl rounded-lg overflow-hidden"
            style={{ background: "var(--surface-elevated)", border: "1px solid var(--border)", marginTop: "4px" }}
          >
            {tools.map((tool) => {
              const isActive = pathname === tool.href;
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 px-3.5 py-2.5 text-[13px] font-medium no-underline",
                    isActive
                      ? "text-[#3B82F6] bg-[rgba(59,130,246,0.08)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[rgba(255,255,255,0.04)]"
                  )}
                >
                  <Icon size={14} />
                  {tool.label}
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
