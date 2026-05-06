import { ToolLayout } from "@/components/layout/ToolLayout";
import { DiffTool } from "@/components/tools/DiffTool";

export const metadata = {
  title: "JSON Diff Tool — Compare Two JSON Files Online",
  description:
    "Compare and diff two JSON files online. Highlight additions, deletions and modifications instantly.",
  openGraph: {
    title: "JSON Diff Tool — Compare Two JSON Files Online",
    description: "Compare and diff two JSON files online. Highlight additions, deletions and modifications.",
  },
};

export default function DiffPage() {
  return (
    <ToolLayout>
      <DiffTool />
    </ToolLayout>
  );
}
