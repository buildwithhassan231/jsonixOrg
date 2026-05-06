import { ToolLayout } from "@/components/layout/ToolLayout";
import { YamlToJsonTool } from "@/components/tools/YamlConverter";

export const metadata = {
  title: "YAML to JSON Converter Online — Jsonix",
  description:
    "Convert YAML to JSON online for free. Instant conversion with validation.",
  openGraph: {
    title: "YAML to JSON Converter Online — Jsonix",
    description: "Convert YAML to JSON online for free. Instant conversion with validation.",
  },
};

export default function YamlToJsonPage() {
  return (
    <ToolLayout>
      <YamlToJsonTool />
    </ToolLayout>
  );
}
