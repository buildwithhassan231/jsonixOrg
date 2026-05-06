import { ToolLayout } from "@/components/layout/ToolLayout";
import { CsvToJsonTool } from "@/components/tools/CsvToJson";

export const metadata = {
  title: "CSV to JSON Converter Online — Jsonix",
  description:
    "Convert CSV to JSON online for free. Instant conversion with auto type detection.",
  openGraph: {
    title: "CSV to JSON Converter Online — Jsonix",
    description: "Convert CSV to JSON online for free. Instant conversion with auto type detection.",
  },
};

export default function CsvToJsonPage() {
  return (
    <ToolLayout>
      <CsvToJsonTool />
    </ToolLayout>
  );
}
