import { ToolLayout } from "@/components/layout/ToolLayout";
import { JsonToCsvTool } from "@/components/tools/JsonToCsv";

export const metadata = {
  title: "JSON to CSV Converter Online — Jsonix",
  description:
    "Convert JSON to CSV online for free. Instant conversion with custom delimiter options.",
  openGraph: {
    title: "JSON to CSV Converter Online — Jsonix",
    description: "Convert JSON to CSV online for free. Instant conversion with custom delimiter options.",
  },
};

export default function JsonToCsvPage() {
  return (
    <ToolLayout>
      <JsonToCsvTool />
    </ToolLayout>
  );
}
