import { ToolLayout } from "@/components/layout/ToolLayout";
import { TreeViewTool } from "@/components/tools/TreeView";

export const metadata = {
  title: "JSON Tree Viewer — Visualize JSON Online — Jsonix",
  description:
    "Visualize JSON as an interactive tree online. Collapse, expand, search and copy JSON paths.",
  openGraph: {
    title: "JSON Tree Viewer — Visualize JSON Online — Jsonix",
    description: "Visualize JSON as an interactive tree online. Collapse, expand, search and copy JSON paths.",
  },
};

export default function TreeViewPage() {
  return (
    <ToolLayout>
      <TreeViewTool />
    </ToolLayout>
  );
}
