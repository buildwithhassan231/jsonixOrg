import { ToolLayout } from "@/components/layout/ToolLayout";
import { MinifierTool } from "@/components/tools/MinifierTool";
import { ToolSeoContent } from "@/components/seo/ToolSeoContent";

export const metadata = {
  title: "JSON Minifier & Compressor Online — Reduce JSON Size Free",
  description:
    "Minify and compress JSON online. Remove whitespace and reduce JSON file size instantly. See exact compression percentage. Free, no signup.",
  keywords: [
    "json minifier", "json compressor", "minify json online",
    "compress json", "json uglifier", "reduce json size", "json minify free",
  ],
  alternates: { canonical: "https://Jsonix.dev/minifier" },
  openGraph: {
    title: "JSON Minifier & Compressor — Jsonix",
    description: "Compress and minify JSON online. See exact file size reduction instantly.",
    url: "https://Jsonix.dev/minifier",
    images: [{ url: "/og/minifier.png", width: 1200, height: 630 }],
  },
};

const schemaJson = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "JSON Minifier & Compressor — Jsonix",
  url: "https://Jsonix.dev/minifier",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: "Minify and compress JSON online. Remove whitespace and reduce JSON file size instantly.",
  featureList: [
    "Client-side processing", "No data sent to server", "No signup required",
    "Instant results", "Free forever", "Shows compression percentage", "Shows exact byte savings",
  ],
  creator: { "@type": "Organization", name: "Jsonix", url: "https://Jsonix.dev" },
});

export default function MinifierPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson }} />
      <ToolLayout>
        <MinifierTool />
        <ToolSeoContent
          toolSlug="minifier"
          h1="JSON Minifier & Compressor Online — Jsonix"
          subtitle="Remove all whitespace from JSON and reduce file size instantly. See the exact compression percentage and byte savings."
          whatIsIt="A JSON minifier (also called a JSON compressor) removes all unnecessary whitespace, newlines, and indentation from a JSON string, producing the most compact valid representation. This is essential for production APIs, mobile apps, and any scenario where bandwidth or storage matters. Jsonix's JSON minifier shows you the original size, minified size, and exact savings percentage so you know exactly how much you've compressed. All processing happens in your browser — your JSON data is never uploaded to any server. The tool is free, instant, and works on JSON of any size."
          howToSteps={[
            "Paste your formatted or readable JSON into the INPUT panel.",
            "The minified output appears instantly in the OUTPUT panel.",
            "Check the stats bar to see original size, minified size, and savings %.",
            "Click Copy to copy the minified JSON, or Download to save it.",
          ]}
          features={[
            "Instant minification — results appear as you type",
            "Shows original size, minified size, and savings percentage",
            "Animated compression progress bar",
            "100% client-side — your JSON never leaves your browser",
            "File upload and download support",
            "Free forever — no account required",
          ]}
        />
      </ToolLayout>
    </>
  );
}
