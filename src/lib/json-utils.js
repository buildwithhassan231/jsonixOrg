/**
 * JSON utility functions — all processing is client-side only.
 * No data is ever sent to any server.
 */

/**
 * Recursively sort object keys alphabetically
 * @param {any} obj
 * @returns {any}
 */
function sortKeysRecursive(obj) {
  if (Array.isArray(obj)) {
    return obj.map(sortKeysRecursive);
  }
  if (obj !== null && typeof obj === "object") {
    return Object.keys(obj)
      .sort()
      .reduce((acc, key) => {
        acc[key] = sortKeysRecursive(obj[key]);
        return acc;
      }, {});
  }
  return obj;
}

/**
 * Parse JSON and return a friendly error with line/col info
 * @param {string} input
 * @returns {{ value: any, error: string | null }}
 */
function parseJSON(input) {
  try {
    const value = JSON.parse(input);
    return { value, error: null };
  } catch (e) {
    return { value: null, error: e.message };
  }
}

/**
 * Extract line and column from a JSON parse error message
 * @param {string} errorMsg
 * @param {string} input
 * @returns {{ line: number, col: number }}
 */
function extractErrorPosition(errorMsg, input) {
  // Try to extract position from error message
  const posMatch = errorMsg.match(/position (\d+)/i);
  if (posMatch) {
    const pos = parseInt(posMatch[1], 10);
    const lines = input.substring(0, pos).split("\n");
    return {
      line: lines.length,
      col: lines[lines.length - 1].length + 1,
    };
  }

  // Try line/column format
  const lineColMatch = errorMsg.match(/line (\d+) column (\d+)/i);
  if (lineColMatch) {
    return {
      line: parseInt(lineColMatch[1], 10),
      col: parseInt(lineColMatch[2], 10),
    };
  }

  return { line: 1, col: 1 };
}

/**
 * Format JSON with optional key sorting
 * @param {string} input
 * @param {number} indent
 * @param {boolean} sortKeys
 * @returns {{ result: string, error: string | null }}
 */
export function formatJSON(input, indent = 2, sortKeys = false) {
  if (!input || !input.trim()) {
    return { result: "", error: null };
  }

  try {
    let parsed = JSON.parse(input);
    if (sortKeys) {
      parsed = sortKeysRecursive(parsed);
    }
    const result = JSON.stringify(parsed, null, indent);
    return { result, error: null };
  } catch (e) {
    return { result: "", error: e.message };
  }
}

/**
 * Collect stats about a JSON value
 * @param {any} value
 * @param {number} currentDepth
 * @returns {{ totalKeys: number, depth: number, arrays: number, objects: number, nulls: number, strings: number, numbers: number, booleans: number }}
 */
function collectStats(value, currentDepth = 0) {
  const stats = {
    totalKeys: 0,
    depth: currentDepth,
    arrays: 0,
    objects: 0,
    nulls: 0,
    strings: 0,
    numbers: 0,
    booleans: 0,
  };

  if (value === null) {
    stats.nulls = 1;
    return stats;
  }

  if (typeof value === "string") {
    stats.strings = 1;
    return stats;
  }

  if (typeof value === "number") {
    stats.numbers = 1;
    return stats;
  }

  if (typeof value === "boolean") {
    stats.booleans = 1;
    return stats;
  }

  if (Array.isArray(value)) {
    stats.arrays = 1;
    for (const item of value) {
      const childStats = collectStats(item, currentDepth + 1);
      stats.totalKeys += childStats.totalKeys;
      stats.depth = Math.max(stats.depth, childStats.depth);
      stats.arrays += childStats.arrays;
      stats.objects += childStats.objects;
      stats.nulls += childStats.nulls;
      stats.strings += childStats.strings;
      stats.numbers += childStats.numbers;
      stats.booleans += childStats.booleans;
    }
    return stats;
  }

  if (typeof value === "object") {
    stats.objects = 1;
    const keys = Object.keys(value);
    stats.totalKeys += keys.length;
    for (const key of keys) {
      const childStats = collectStats(value[key], currentDepth + 1);
      stats.totalKeys += childStats.totalKeys;
      stats.depth = Math.max(stats.depth, childStats.depth);
      stats.arrays += childStats.arrays;
      stats.objects += childStats.objects;
      stats.nulls += childStats.nulls;
      stats.strings += childStats.strings;
      stats.numbers += childStats.numbers;
      stats.booleans += childStats.booleans;
    }
    return stats;
  }

  return stats;
}

/**
 * Validate JSON and return errors + stats
 * @param {string} input
 * @returns {{ valid: boolean, errors: Array<{line: number, col: number, message: string}>, stats: object }}
 */
export function validateJSON(input) {
  if (!input || !input.trim()) {
    return {
      valid: false,
      errors: [],
      stats: null,
    };
  }

  try {
    const parsed = JSON.parse(input);
    const stats = collectStats(parsed);
    return {
      valid: true,
      errors: [],
      stats,
    };
  } catch (e) {
    const { line, col } = extractErrorPosition(e.message, input);
    return {
      valid: false,
      errors: [{ line, col, message: e.message }],
      stats: null,
    };
  }
}

/**
 * Minify JSON
 * @param {string} input
 * @returns {{ result: string, originalSize: number, minifiedSize: number, savings: number, error: string | null }}
 */
export function minifyJSON(input) {
  if (!input || !input.trim()) {
    return { result: "", originalSize: 0, minifiedSize: 0, savings: 0, error: null };
  }

  const originalSize = new Blob([input]).size;

  try {
    const parsed = JSON.parse(input);
    const result = JSON.stringify(parsed);
    const minifiedSize = new Blob([result]).size;
    const savings = originalSize > 0 ? Math.round(((originalSize - minifiedSize) / originalSize) * 100) : 0;
    return { result, originalSize, minifiedSize, savings, error: null };
  } catch (e) {
    return { result: "", originalSize, minifiedSize: 0, savings: 0, error: e.message };
  }
}

/**
 * Deep diff two JSON values
 * @param {any} original
 * @param {any} modified
 * @param {string} path
 * @returns {Array<{path: string, type: 'added'|'removed'|'modified', oldValue?: any, newValue?: any}>}
 */
function deepDiff(original, modified, path = "") {
  const results = [];

  if (original === modified) return results;

  // Both are objects (non-null, non-array)
  if (
    original !== null &&
    modified !== null &&
    typeof original === "object" &&
    typeof modified === "object" &&
    !Array.isArray(original) &&
    !Array.isArray(modified)
  ) {
    const allKeys = new Set([...Object.keys(original), ...Object.keys(modified)]);
    for (const key of allKeys) {
      const childPath = path ? `${path}.${key}` : key;
      if (!(key in original)) {
        results.push({ path: childPath, type: "added", newValue: modified[key] });
      } else if (!(key in modified)) {
        results.push({ path: childPath, type: "removed", oldValue: original[key] });
      } else {
        results.push(...deepDiff(original[key], modified[key], childPath));
      }
    }
    return results;
  }

  // Both are arrays
  if (Array.isArray(original) && Array.isArray(modified)) {
    const maxLen = Math.max(original.length, modified.length);
    for (let i = 0; i < maxLen; i++) {
      const childPath = `${path}[${i}]`;
      if (i >= original.length) {
        results.push({ path: childPath, type: "added", newValue: modified[i] });
      } else if (i >= modified.length) {
        results.push({ path: childPath, type: "removed", oldValue: original[i] });
      } else {
        results.push(...deepDiff(original[i], modified[i], childPath));
      }
    }
    return results;
  }

  // Primitive change
  results.push({ path: path || "(root)", type: "modified", oldValue: original, newValue: modified });
  return results;
}

/**
 * Diff two JSON strings
 * @param {string} originalStr
 * @param {string} modifiedStr
 * @returns {{ diffs: Array, error: string | null }}
 */
export function diffJSON(originalStr, modifiedStr) {
  if (!originalStr.trim() && !modifiedStr.trim()) {
    return { diffs: [], error: null };
  }

  try {
    const original = JSON.parse(originalStr || "null");
    const modified = JSON.parse(modifiedStr || "null");
    const diffs = deepDiff(original, modified);
    return { diffs, error: null };
  } catch (e) {
    return { diffs: [], error: e.message };
  }
}

/**
 * Flatten a nested object with dot notation keys
 * @param {object} obj
 * @param {string} prefix
 * @returns {object}
 */
function flattenObject(obj, prefix = "") {
  const result = {};
  for (const key of Object.keys(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;
    const val = obj[key];
    if (val !== null && typeof val === "object" && !Array.isArray(val)) {
      Object.assign(result, flattenObject(val, newKey));
    } else {
      result[newKey] = val;
    }
  }
  return result;
}

/**
 * Convert JSON to CSV
 * @param {string} input
 * @param {string} delimiter
 * @param {boolean} includeHeaders
 * @param {boolean} flatten
 * @returns {{ result: string, error: string | null }}
 */
export function jsonToCSV(input, delimiter = ",", includeHeaders = true, flatten = false) {
  if (!input || !input.trim()) {
    return { result: "", error: null };
  }

  try {
    const parsed = JSON.parse(input);
    const arr = Array.isArray(parsed) ? parsed : [parsed];

    if (arr.length === 0) {
      return { result: "", error: null };
    }

    // Flatten if needed
    const rows = flatten ? arr.map((item) => (typeof item === "object" && item !== null ? flattenObject(item) : item)) : arr;

    // Collect all headers
    const headers = [];
    const headerSet = new Set();
    for (const row of rows) {
      if (typeof row === "object" && row !== null) {
        for (const key of Object.keys(row)) {
          if (!headerSet.has(key)) {
            headerSet.add(key);
            headers.push(key);
          }
        }
      }
    }

    if (headers.length === 0) {
      // Simple array of primitives
      const lines = [];
      if (includeHeaders) lines.push("value");
      for (const row of rows) {
        lines.push(escapeCSVValue(String(row), delimiter));
      }
      return { result: lines.join("\n"), error: null };
    }

    const lines = [];
    if (includeHeaders) {
      lines.push(headers.map((h) => escapeCSVValue(h, delimiter)).join(delimiter));
    }

    for (const row of rows) {
      const values = headers.map((h) => {
        const val = row[h];
        if (val === null || val === undefined) return "";
        if (typeof val === "object") return escapeCSVValue(JSON.stringify(val), delimiter);
        return escapeCSVValue(String(val), delimiter);
      });
      lines.push(values.join(delimiter));
    }

    return { result: lines.join("\n"), error: null };
  } catch (e) {
    return { result: "", error: e.message };
  }
}

/**
 * Escape a CSV value
 * @param {string} value
 * @param {string} delimiter
 * @returns {string}
 */
function escapeCSVValue(value, delimiter) {
  if (value.includes(delimiter) || value.includes('"') || value.includes("\n") || value.includes("\r")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Auto-detect and convert string to appropriate type
 * @param {string} value
 * @returns {any}
 */
function autoDetectType(value) {
  if (value === "" || value === null || value === undefined) return null;
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "null") return null;
  const num = Number(value);
  if (!isNaN(num) && value.trim() !== "") return num;
  return value;
}

/**
 * Convert CSV to JSON
 * @param {string} input
 * @param {boolean} firstRowHeaders
 * @param {boolean} autoDetectTypes
 * @returns {{ result: string, error: string | null }}
 */
export function csvToJSON(input, firstRowHeaders = true, autoDetectTypes = true) {
  if (!input || !input.trim()) {
    return { result: "", error: null };
  }

  try {
    const lines = parseCSVLines(input);
    if (lines.length === 0) {
      return { result: "[]", error: null };
    }

    let headers;
    let dataLines;

    if (firstRowHeaders) {
      headers = lines[0];
      dataLines = lines.slice(1);
    } else {
      headers = lines[0].map((_, i) => `field${i + 1}`);
      dataLines = lines;
    }

    const result = dataLines
      .filter((line) => line.some((cell) => cell.trim() !== ""))
      .map((line) => {
        const obj = {};
        headers.forEach((header, i) => {
          const raw = i < line.length ? line[i] : "";
          obj[header] = autoDetectTypes ? autoDetectType(raw) : raw;
        });
        return obj;
      });

    return { result: JSON.stringify(result, null, 2), error: null };
  } catch (e) {
    return { result: "", error: e.message };
  }
}

/**
 * Parse CSV into array of arrays, handling quoted fields
 * @param {string} input
 * @returns {string[][]}
 */
function parseCSVLines(input) {
  const lines = [];
  let currentLine = [];
  let currentField = "";
  let inQuotes = false;
  let i = 0;

  // Auto-detect delimiter
  const firstLine = input.split("\n")[0];
  let delimiter = ",";
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  if (semicolonCount > commaCount && semicolonCount > tabCount) delimiter = ";";
  else if (tabCount > commaCount) delimiter = "\t";

  while (i < input.length) {
    const char = input[i];

    if (char === '"') {
      if (inQuotes && input[i + 1] === '"') {
        currentField += '"';
        i += 2;
        continue;
      }
      inQuotes = !inQuotes;
      i++;
      continue;
    }

    if (!inQuotes && char === delimiter) {
      currentLine.push(currentField);
      currentField = "";
      i++;
      continue;
    }

    if (!inQuotes && (char === "\n" || (char === "\r" && input[i + 1] === "\n"))) {
      currentLine.push(currentField);
      lines.push(currentLine);
      currentLine = [];
      currentField = "";
      if (char === "\r") i++;
      i++;
      continue;
    }

    if (!inQuotes && char === "\r") {
      currentLine.push(currentField);
      lines.push(currentLine);
      currentLine = [];
      currentField = "";
      i++;
      continue;
    }

    currentField += char;
    i++;
  }

  // Last field/line
  if (currentField || currentLine.length > 0) {
    currentLine.push(currentField);
    lines.push(currentLine);
  }

  return lines;
}

/**
 * Format file size in human-readable form
 * @param {number} bytes
 * @returns {string}
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Get a sample JSON string for demos
 * @returns {string}
 */
export function getSampleJSON() {
  return JSON.stringify(
    {
      name: "Jsonix",
      version: "1.0.0",
      description: "Developer Tools. No Signup. No Limits.",
      features: ["formatter", "validator", "minifier", "diff", "converter"],
      author: {
        name: "Developer",
        email: "dev@example.com",
        location: {
          city: "San Francisco",
          country: "USA",
        },
      },
      stats: {
        users: 50000,
        dailyRequests: 1200000,
        uptime: 99.99,
        isOpenSource: true,
        license: null,
      },
      tags: ["json", "tools", "developer", "free"],
    },
    null,
    2
  );
}
