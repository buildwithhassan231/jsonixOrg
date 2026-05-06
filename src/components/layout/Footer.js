import Link from "next/link";

export function Footer() {
  return (
    <footer
      className="flex items-center justify-between px-4 shrink-0 select-none"
      style={{
        height: "36px",
        background: "var(--statusbar-bg)",
        borderTop: "1px solid var(--border)",
        fontSize: "11px",
        color: "var(--text-muted)",
      }}
    >
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-[#10B981]" />
        <span>Client-side only — no data is sent to any server</span>
      </div>
      <div className="flex items-center gap-3">
        <Link href="/about" className="hover:text-[var(--text-secondary)] no-underline transition-colors">
          About
        </Link>
        <span className="text-[var(--border)]">|</span>
        <span>© {new Date().getFullYear()} Jsonix</span>
      </div>
    </footer>
  );
}
