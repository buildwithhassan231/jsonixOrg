import { ToolLayout } from "@/components/layout/ToolLayout";
import { JsonToYamlTool } from "@/components/tools/YamlConverter";

export const metadata = {
  title: "JSON to YAML Converter Online — Jsonix",
  description:
    "Convert JSON to YAML online for free. Instant conversion with syntax highlighting.",
  openGraph: {
    title: "JSON to YAML Converter Online — Jsonix",
    description: "Convert JSON to YAML online for free. Instant conversion with syntax highlighting.",
  },
};

export default function JsonToYamlPage() {
  return (
    <ToolLayout>
      <JsonToYamlTool />
    </ToolLayout>
  );
}
