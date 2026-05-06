import { RelatedTools } from "./RelatedTools";

export function ToolSeoContent({ toolSlug, h1, subtitle, whatIsIt, howToSteps, features, relatedLimit = 3 }) {
  const toolLabel = h1.split("—")[0].trim();
  return (
    <section
      aria-label={"About " + h1}
      style={{ background: "var(--surface)", borderTop: "1px solid var(--border)" }}
    >
      <div className="mx-auto px-4 py-10" style={{ maxWidth: "720px" }}>

        <header className="mb-8">
          <h1 className="text-[22px] font-semibold text-[var(--text-primary)] mb-2 leading-snug">
            {h1}
          </h1>
          <p className="text-[14px] text-[var(--text-secondary)] leading-relaxed">
            {subtitle}
          </p>
        </header>

        <section aria-label="About this tool" className="mb-7">
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)] mb-2">
            {"What is a " + toolLabel + "?"}
          </h2>
          <p className="text-[13px] text-[var(--text-secondary)] leading-[1.75]">
            {whatIsIt}
          </p>
        </section>

        <section aria-label="How to use" className="mb-7">
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)] mb-3">
            {"How to use the " + toolLabel}
          </h2>
          <ol className="space-y-2 list-none p-0 m-0">
            {howToSteps.map((step, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[13px] text-[var(--text-secondary)]">
                <span
                  className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5"
                  style={{ background: "#3B82F6", color: "#fff" }}
                >
                  {i + 1}
                </span>
                <span className="leading-[1.6]">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-label="Features" className="mb-8">
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)] mb-3">
            Features
          </h2>
          <ul className="space-y-1.5 list-none p-0 m-0">
            {features.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-[13px] text-[var(--text-secondary)]">
                <span className="text-[#10B981] mt-0.5 shrink-0 font-bold">{"✓"}</span>
                <span className="leading-[1.6]">{f}</span>
              </li>
            ))}
          </ul>
        </section>

        <RelatedTools exclude={toolSlug} limit={relatedLimit} />

      </div>
    </section>
  );
}
