/**
 * Diff utilities for JSON comparison
 */

/**
 * Format a diff result for display
 * @param {Array<{path: string, type: 'added'|'removed'|'modified', oldValue?: any, newValue?: any}>} diffs
 * @returns {string}
 */
export function formatDiffOutput(diffs) {
  if (diffs.length === 0) {
    return "// No differences found — JSONs are identical";
  }

  const lines = [];
  lines.push(`// ${diffs.length} difference${diffs.length === 1 ? "" : "s"} found`);
  lines.push("");

  for (const diff of diffs) {
    switch (diff.type) {
      case "added":
        lines.push(`+ ${diff.path}`);
        lines.push(`  new: ${JSON.stringify(diff.newValue, null, 2).replace(/\n/g, "\n  ")}`);
        break;
      case "removed":
        lines.push(`- ${diff.path}`);
        lines.push(`  was: ${JSON.stringify(diff.oldValue, null, 2).replace(/\n/g, "\n  ")}`);
        break;
      case "modified":
        lines.push(`~ ${diff.path}`);
        lines.push(`  old: ${JSON.stringify(diff.oldValue)}`);
        lines.push(`  new: ${JSON.stringify(diff.newValue)}`);
        break;
    }
    lines.push("");
  }

  return lines.join("\n");
}

/**
 * Get diff summary counts
 * @param {Array} diffs
 * @returns {{ added: number, removed: number, modified: number }}
 */
export function getDiffSummary(diffs) {
  return diffs.reduce(
    (acc, diff) => {
      acc[diff.type] = (acc[diff.type] || 0) + 1;
      return acc;
    },
    { added: 0, removed: 0, modified: 0 }
  );
}
