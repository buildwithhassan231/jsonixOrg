import Link from "next/link";
import { ArrowRight } from "lucide-react";

const ALL_TOOLS = [
  { slug: "formatter",    name: "JSON Formatter",   desc: "Beautify and prettify JSON with configurable indentation." },
  { slug: "validator",    name: "JSON Validator",   desc: "Validate JSON and get exact error line numbers." },
  { slug: "minifier",     name: "JSON Minifier",    desc: "Compress JSON and see exact file size savings." },
  { slug: "diff",         name: "JSON Diff",        desc: "Compare two JSON files and highlight every change." },
  { slug: "json-to-csv",  name: "JSON to CSV",      desc: "Convert JSON arrays to CSV with custom delimiters." },
  { slug: "csv-to-json",  name: "CSV to JSON",      desc: "Convert CSV to JSON with auto type detection." },
  { slug: "json-to-yaml", name: "JSON to YAML",     desc: "Convert JSON to YAML for config files and DevOps." },
  { slug: "yaml-to-json", name: "YAML to JSON",     desc: "Convert YAML back to valid JSON instantly." },
  { slug: "tree-view",    name: "JSON Tree Viewer", desc: "Explore JSON as an interactive collapsible tree." },
];

export function RelatedTools({ exclude, limit = 3 }) {
  const related = ALL_TOOLS.filter((t) => t.slug !== exclude).slice(0, limit);
  return (
    <section aria-label="Related tools" className="border-t border-[var(--border)] pt-8 mt-8">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-4">
        Related Tools
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {related.map((tool) => (
          <Link
            key={tool.slug}
            href={"/" + tool.slug}
            className="group flex flex-col gap-1 p-3 rounded-sm no-underline hover:bg-[var(--surface-elevated)]"
            style={{ border: "1px solid var(--border)", background: "var(--surface)" }}
          >
            <span className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[var(--text-primary)] group-hover:text-[#3B82F6]">
                {tool.name}
              </span>
              <ArrowRight size={13} className="text-[var(--text-muted)] group-hover:text-[#3B82F6] shrink-0" />
            </span>
            <span className="text-[12px] text-[var(--text-secondary)] leading-snug">
              {tool.desc}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
