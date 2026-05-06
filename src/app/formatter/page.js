import { ToolLayout } from "@/components/layout/ToolLayout";
import { FormatterTool } from "@/components/tools/FormatterTool";
import { ToolSeoContent } from "@/components/seo/ToolSeoContent";

export const metadata = {
  title: "JSON Formatter & Beautifier Online — Free & Instant",
  description:
    "Format and beautify JSON online for free. Paste messy JSON and get clean, indented, readable output instantly. No signup, no upload — works in your browser.",
  keywords: [
    "json formatter", "json beautifier", "json prettifier",
    "format json online", "json indenter", "pretty print json",
    "json formatter online free",
  ],
  alternates: { canonical: "https://Jsonix.dev/formatter" },
  openGraph: {
    title: "JSON Formatter & Beautifier — Jsonix",
    description: "Format and beautify JSON online instantly. Free, private, no signup required.",
    url: "https://Jsonix.dev/formatter",
    images: [{ url: "/og/formatter.png", width: 1200, height: 630 }],
  },
};

// JSON-LD rendered in <head> by Next.js — must be a plain <script> in a
// server component, NOT inside any client component wrapper.
const schemaJson = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "JSON Formatter & Beautifier — Jsonix",
  url: "https://Jsonix.dev/formatter",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: "Format and beautify JSON online for free. Paste messy JSON and get clean, indented, readable output instantly.",
  featureList: [
    "Client-side processing", "No data sent to server",
    "No signup required", "Instant results", "Free forever",
    "Configurable indentation", "Sort keys alphabetically",
  ],
  creator: { "@type": "Organization", name: "Jsonix", url: "https://Jsonix.dev" },
});

export default function FormatterPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson }} />
      <ToolLayout>
        <FormatterTool />
        <ToolSeoContent
          toolSlug="formatter"
          h1="JSON Formatter & Beautifier Online — Jsonix"
          subtitle="Paste messy, minified, or unreadable JSON and get clean, properly indented output in one click. Free, instant, and 100% private."
          whatIsIt="A JSON formatter (also called a JSON beautifier or JSON prettifier) takes raw, compact, or poorly formatted JSON and outputs it in a human-readable, indented structure. Developers use JSON formatters daily when debugging API responses, reading config files, or inspecting data payloads. Jsonix's JSON formatter runs entirely in your browser — your data never leaves your machine. It supports configurable indentation (2 spaces, 4 spaces, or tabs), optional alphabetical key sorting, and real-time formatting as you type. Unlike other online JSON formatters, Jsonix is completely free, requires no signup, and processes everything client-side for maximum privacy."
          howToSteps={[
            "Paste or type your JSON into the INPUT panel on the left.",
            "The formatted JSON appears instantly in the OUTPUT panel on the right.",
            "Adjust indent size (2, 4, or Tab) using the toolbar options.",
            "Toggle 'Sort keys' to alphabetically sort all object keys.",
            "Click Copy to copy the result, or Download to save as a .json file.",
          ]}
          features={[
            "Real-time formatting — output updates as you type (300ms debounce)",
            "Configurable indentation: 2 spaces, 4 spaces, or tabs",
            "Sort keys alphabetically with one click",
            "Format on paste — auto-formats when you paste JSON",
            "100% client-side — your JSON never leaves your browser",
            "File upload — drag and drop or upload .json files",
            "Download formatted JSON as a file",
            "Free forever — no account required",
          ]}
        />
      </ToolLayout>
    </>
  );
}
