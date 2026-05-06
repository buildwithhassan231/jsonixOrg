import Link from "next/link";
import { TopBar } from "@/components/layout/TopBar";
import { Footer } from "@/components/layout/Footer";
import { Shield, Zap, Code2, Globe } from "lucide-react";

export const metadata = {
  title: "About — Jsonix",
  description:
    "Jsonix is a free, open-source collection of JSON developer tools. Built for developers, by developers.",
};

const tools = [
  {
    name: "JSON Formatter",
    href: "/formatter",
    description: "Beautify and prettify JSON with configurable indentation and key sorting.",
  },
  {
    name: "JSON Validator",
    href: "/validator",
    description: "Validate JSON with detailed error messages, line numbers, and statistics.",
  },
  {
    name: "JSON Minifier",
    href: "/minifier",
    description: "Compress JSON to reduce file size. Shows savings percentage.",
  },
  {
    name: "JSON Diff",
    href: "/diff",
    description: "Compare two JSON objects and highlight additions, removals, and changes.",
  },
  {
    name: "JSON to CSV",
    href: "/json-to-csv",
    description: "Convert JSON arrays to CSV with custom delimiters and header options.",
  },
  {
    name: "CSV to JSON",
    href: "/csv-to-json",
    description: "Convert CSV data to JSON with auto type detection.",
  },
  {
    name: "JSON to YAML",
    href: "/json-to-yaml",
    description: "Convert JSON to YAML format with proper syntax highlighting.",
  },
  {
    name: "YAML to JSON",
    href: "/yaml-to-json",
    description: "Convert YAML back to JSON format.",
  },
  {
    name: "JSON Tree View",
    href: "/tree-view",
    description: "Visualize JSON as an interactive collapsible tree. Search and copy paths.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar />
      <main
        className="flex-1 overflow-auto"
        style={{ marginTop: "54px", background: "var(--bg)" }}
      >
        <div className="max-w-3xl mx-auto px-4 py-12">
          {/* Hero */}
          <div className="mb-12">
            <h1 className="text-[28px] font-semibold text-[var(--text-primary)] mb-3">
              Built for developers, by developers
            </h1>
            <p className="text-[15px] text-[var(--text-secondary)] leading-relaxed">
              Jsonix is a free collection of JSON developer tools. No signup, no limits,
              no data sent to any server. Everything runs directly in your browser.
            </p>
          </div>

          {/* Privacy statement */}
          <div
            className="flex items-start gap-3 p-4 rounded-sm mb-10"
            style={{ background: "#10B98110", border: "1px solid #10B98130" }}
          >
            <Shield size={18} className="text-[#10B981] mt-0.5 shrink-0" />
            <div>
              <div className="text-[14px] font-semibold text-[#10B981] mb-1">
                100% Privacy Safe
              </div>
              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                All JSON processing happens entirely in your browser using JavaScript.
                No data is ever sent to any server. No logs, no tracking, no analytics.
                Your JSON stays on your machine.
              </p>
            </div>
          </div>

          {/* Tools list */}
          <h2 className="text-[18px] font-semibold text-[var(--text-primary)] mb-4">
            Available Tools
          </h2>
          <div className="grid gap-3 mb-12">
            {tools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="flex items-start gap-3 p-3 rounded-sm no-underline hover:bg-[var(--surface-elevated)]"
                style={{ border: "1px solid var(--border)", background: "var(--surface)" }}
              >
                <Code2 size={16} className="text-[#3B82F6] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[13px] font-semibold text-[var(--text-primary)] mb-0.5">
                    {tool.name}
                  </div>
                  <div className="text-[12px] text-[var(--text-secondary)]">
                    {tool.description}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Tech stack */}
          <h2 className="text-[18px] font-semibold text-[var(--text-primary)] mb-4">
            Tech Stack
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-12">
            {[
              { name: "Next.js", desc: "React framework" },
              { name: "React", desc: "UI library" },
              { name: "Tailwind CSS", desc: "Styling" },
              { name: "Monaco Editor", desc: "Code editor" },
              { name: "next-themes", desc: "Dark/light mode" },
              { name: "lucide-react", desc: "Icons" },
            ].map((tech) => (
              <div
                key={tech.name}
                className="p-3 rounded-sm"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                  {tech.name}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">{tech.desc}</div>
              </div>
            ))}
          </div>

          {/* Features */}
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              {
                icon: <Shield size={16} className="text-[#10B981]" />,
                title: "Privacy First",
                desc: "Zero data leaves your browser. Ever.",
              },
              {
                icon: <Zap size={16} className="text-[#F59E0B]" />,
                title: "Instant Processing",
                desc: "Real-time results as you type, debounced at 300ms.",
              },
              {
                icon: <Globe size={16} className="text-[#3B82F6]" />,
                title: "No Signup",
                desc: "Open the page and start working. No account needed.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="p-4 rounded-sm"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <div className="flex items-center gap-2 mb-2">
                  {feature.icon}
                  <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                    {feature.title}
                  </span>
                </div>
                <p className="text-[12px] text-[var(--text-secondary)]">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
