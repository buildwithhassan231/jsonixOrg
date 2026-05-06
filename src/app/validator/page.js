import { ToolLayout } from "@/components/layout/ToolLayout";
import { ValidatorTool } from "@/components/tools/ValidatorTool";
import { ToolSeoContent } from "@/components/seo/ToolSeoContent";

export const metadata = {
  title: "JSON Validator Online — Validate JSON Free with Error Lines",
  description:
    "Validate JSON online instantly. Get exact error line numbers and detailed messages. Check if your JSON is valid with one click. Free, fast, private.",
  keywords: [
    "json validator", "validate json online", "json syntax checker",
    "json error checker", "is my json valid", "json lint online", "check json format",
  ],
  alternates: { canonical: "https://Jsonix.dev/validator" },
  openGraph: {
    title: "JSON Validator Online — Jsonix",
    description: "Validate JSON with detailed error messages and line numbers. Free and instant.",
    url: "https://Jsonix.dev/validator",
    images: [{ url: "/og/validator.png", width: 1200, height: 630 }],
  },
};

const schemaJson = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "JSON Validator Online — Jsonix",
  url: "https://Jsonix.dev/validator",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: "Validate JSON online instantly. Get exact error line numbers and detailed messages.",
  featureList: [
    "Client-side processing", "No data sent to server", "No signup required",
    "Instant results", "Free forever", "Exact error line numbers", "JSON statistics panel",
  ],
  creator: { "@type": "Organization", name: "Jsonix", url: "https://Jsonix.dev" },
});

export default function ValidatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson }} />
      <ToolLayout>
        <ValidatorTool />
        <ToolSeoContent
          toolSlug="validator"
          h1="JSON Validator Online — Jsonix"
          subtitle="Instantly check if your JSON is valid. Get exact error line numbers, column positions, and detailed error messages. Free, no signup."
          whatIsIt="A JSON validator checks whether a JSON string conforms to the JSON specification (RFC 8259). It tells you exactly where syntax errors occur — the line number, column, and a human-readable description of what went wrong. Jsonix's JSON validator runs entirely in your browser, so your sensitive API keys, config data, or payloads are never transmitted anywhere. Beyond basic validation, it also shows a statistics panel for valid JSON: total keys, nesting depth, array count, object count, and data type breakdown. This makes it useful not just for checking validity but for understanding the structure of unfamiliar JSON data."
          howToSteps={[
            "Paste or type your JSON into the editor.",
            "Validation runs automatically as you type.",
            "If invalid: see the exact error line, column, and message below the editor.",
            "If valid: see a green checkmark and a full statistics panel.",
            "Click any error to jump to that line in the editor.",
          ]}
          features={[
            "Real-time validation as you type",
            "Exact error line and column numbers",
            "Human-readable error messages",
            "JSON statistics: keys, depth, arrays, objects, nulls",
            "Data type breakdown (strings, numbers, booleans)",
            "100% client-side — no data sent to any server",
            "Free forever — no account required",
          ]}
        />
      </ToolLayout>
    </>
  );
}
