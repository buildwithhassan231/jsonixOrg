/**
 * YAML conversion utilities — pure client-side, no external YAML library needed.
 * Implements a subset of YAML sufficient for JSON-equivalent data.
 */

/**
 * Convert a JSON value to YAML string
 * @param {any} value
 * @param {number} indent
 * @param {string} prefix
 * @returns {string}
 */
function valueToYAML(value, indent = 0, isArrayItem = false) {
  const spaces = "  ".repeat(indent);
  const itemPrefix = isArrayItem ? "" : "";

  if (value === null) return "null";
  if (value === true) return "true";
  if (value === false) return "false";

  if (typeof value === "number") {
    return String(value);
  }

  if (typeof value === "string") {
    // Check if string needs quoting
    if (
      value === "" ||
      value === "null" ||
      value === "true" ||
      value === "false" ||
      /^[\d]/.test(value) ||
      /[:#\[\]{},&*?|<>=!%@`]/.test(value) ||
      value.includes("\n") ||
      value.includes('"') ||
      value.startsWith(" ") ||
      value.endsWith(" ")
    ) {
      // Use double quotes, escape special chars
      const escaped = value
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"')
        .replace(/\n/g, "\\n")
        .replace(/\r/g, "\\r")
        .replace(/\t/g, "\\t");
      return `"${escaped}"`;
    }
    return value;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    const lines = [];
    for (const item of value) {
      const itemVal = valueToYAML(item, indent + 1, true);
      if (typeof item === "object" && item !== null && !Array.isArray(item)) {
        // Object in array — inline first key on same line as dash
        const keys = Object.keys(item);
        if (keys.length === 0) {
          lines.push(`${spaces}- {}`);
        } else {
          const firstKey = keys[0];
          const firstVal = valueToYAML(item[firstKey], indent + 1);
          const firstLine = `${spaces}- ${firstKey}: ${firstVal}`;
          const restLines = keys.slice(1).map((k) => {
            const v = valueToYAML(item[k], indent + 1);
            if (typeof item[k] === "object" && item[k] !== null) {
              return `${spaces}  ${k}:\n${objectToYAML(item[k], indent + 2)}`;
            }
            return `${spaces}  ${k}: ${v}`;
          });
          lines.push([firstLine, ...restLines].join("\n"));
        }
      } else if (typeof item === "object" && Array.isArray(item)) {
        lines.push(`${spaces}-\n${valueToYAML(item, indent + 1)}`);
      } else {
        lines.push(`${spaces}- ${itemVal}`);
      }
    }
    return lines.join("\n");
  }

  if (typeof value === "object") {
    return objectToYAML(value, indent);
  }

  return String(value);
}

/**
 * Convert an object to YAML lines
 * @param {object} obj
 * @param {number} indent
 * @returns {string}
 */
function objectToYAML(obj, indent = 0) {
  const spaces = "  ".repeat(indent);
  const keys = Object.keys(obj);
  if (keys.length === 0) return `${spaces}{}`;

  const lines = [];
  for (const key of keys) {
    const val = obj[key];
    const yamlKey = /[:#\[\]{},&*?|<>=!%@`\s]/.test(key) ? `"${key}"` : key;

    if (val === null || typeof val !== "object") {
      lines.push(`${spaces}${yamlKey}: ${valueToYAML(val, indent)}`);
    } else if (Array.isArray(val)) {
      if (val.length === 0) {
        lines.push(`${spaces}${yamlKey}: []`);
      } else {
        lines.push(`${spaces}${yamlKey}:`);
        lines.push(valueToYAML(val, indent));
      }
    } else {
      lines.push(`${spaces}${yamlKey}:`);
      lines.push(objectToYAML(val, indent + 1));
    }
  }
  return lines.join("\n");
}

/**
 * Convert JSON string to YAML string
 * @param {string} input
 * @returns {{ result: string, error: string | null }}
 */
export function jsonToYAML(input) {
  if (!input || !input.trim()) {
    return { result: "", error: null };
  }

  try {
    const parsed = JSON.parse(input);
    let yaml = "";

    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      yaml = objectToYAML(parsed, 0);
    } else {
      yaml = valueToYAML(parsed, 0);
    }

    return { result: yaml, error: null };
  } catch (e) {
    return { result: "", error: e.message };
  }
}

/**
 * Parse YAML string to JSON value
 * This is a simplified YAML parser that handles JSON-equivalent YAML.
 * @param {string} input
 * @returns {{ result: string, error: string | null }}
 */
export function yamlToJSON(input) {
  if (!input || !input.trim()) {
    return { result: "", error: null };
  }

  try {
    const parsed = parseYAML(input);
    return { result: JSON.stringify(parsed, null, 2), error: null };
  } catch (e) {
    return { result: "", error: `YAML parse error: ${e.message}` };
  }
}

/**
 * Simple YAML parser
 * @param {string} input
 * @returns {any}
 */
function parseYAML(input) {
  const lines = input.split("\n");
  const result = parseYAMLLines(lines, 0, 0);
  return result.value;
}

/**
 * Parse YAML lines starting at a given index and indent level
 * @param {string[]} lines
 * @param {number} startLine
 * @param {number} baseIndent
 * @returns {{ value: any, nextLine: number }}
 */
function parseYAMLLines(lines, startLine, baseIndent) {
  // Skip empty lines and comments
  let i = startLine;
  while (i < lines.length && (lines[i].trim() === "" || lines[i].trim().startsWith("#"))) {
    i++;
  }

  if (i >= lines.length) {
    return { value: null, nextLine: i };
  }

  const firstLine = lines[i];
  const indent = getIndent(firstLine);

  if (indent < baseIndent) {
    return { value: null, nextLine: i };
  }

  const trimmed = firstLine.trim();

  // Array item
  if (trimmed.startsWith("- ") || trimmed === "-") {
    return parseYAMLArray(lines, i, indent);
  }

  // Object
  if (trimmed.includes(": ") || trimmed.endsWith(":")) {
    return parseYAMLObject(lines, i, indent);
  }

  // Scalar
  return { value: parseScalar(trimmed), nextLine: i + 1 };
}

/**
 * Parse a YAML array
 */
function parseYAMLArray(lines, startLine, baseIndent) {
  const arr = [];
  let i = startLine;

  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "" || line.trim().startsWith("#")) {
      i++;
      continue;
    }

    const indent = getIndent(line);
    if (indent < baseIndent) break;
    if (indent > baseIndent) {
      i++;
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed.startsWith("-")) break;

    const afterDash = trimmed.slice(1).trim();

    if (afterDash === "") {
      // Value on next line(s)
      const childResult = parseYAMLLines(lines, i + 1, baseIndent + 2);
      arr.push(childResult.value);
      i = childResult.nextLine;
    } else if (afterDash.includes(": ") || afterDash.endsWith(":")) {
      // Inline object
      const objLines = [`${" ".repeat(baseIndent + 2)}${afterDash}`, ...collectChildLines(lines, i + 1, baseIndent + 2)];
      const objResult = parseYAMLObject(objLines, 0, baseIndent + 2);
      arr.push(objResult.value);
      i = i + 1 + (objResult.nextLine - 1);
    } else {
      arr.push(parseScalar(afterDash));
      i++;
    }
  }

  return { value: arr, nextLine: i };
}

/**
 * Collect child lines at a given indent level
 */
function collectChildLines(lines, startLine, minIndent) {
  const result = [];
  let i = startLine;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "" || line.trim().startsWith("#")) {
      i++;
      continue;
    }
    if (getIndent(line) < minIndent) break;
    result.push(line);
    i++;
  }
  return result;
}

/**
 * Parse a YAML object
 */
function parseYAMLObject(lines, startLine, baseIndent) {
  const obj = {};
  let i = startLine;

  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "" || line.trim().startsWith("#")) {
      i++;
      continue;
    }

    const indent = getIndent(line);
    if (indent < baseIndent) break;
    if (indent > baseIndent) {
      i++;
      continue;
    }

    const trimmed = line.trim();
    if (trimmed.startsWith("-")) break;

    // Find key: value
    const colonIdx = findKeyColon(trimmed);
    if (colonIdx === -1) {
      i++;
      continue;
    }

    const rawKey = trimmed.slice(0, colonIdx).trim();
    const key = parseScalar(rawKey);
    const afterColon = trimmed.slice(colonIdx + 1).trim();

    if (afterColon === "" || afterColon.startsWith("#")) {
      // Value on next lines
      const childResult = parseYAMLLines(lines, i + 1, baseIndent + 2);
      obj[key] = childResult.value;
      i = childResult.nextLine;
    } else if (afterColon === "[]") {
      obj[key] = [];
      i++;
    } else if (afterColon === "{}") {
      obj[key] = {};
      i++;
    } else {
      obj[key] = parseScalar(afterColon);
      i++;
    }
  }

  return { value: obj, nextLine: i };
}

/**
 * Find the colon that separates key from value (not inside quotes)
 */
function findKeyColon(str) {
  let inQuotes = false;
  let quoteChar = "";
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (!inQuotes && (c === '"' || c === "'")) {
      inQuotes = true;
      quoteChar = c;
    } else if (inQuotes && c === quoteChar) {
      inQuotes = false;
    } else if (!inQuotes && c === ":") {
      // Must be followed by space or end of string
      if (i + 1 >= str.length || str[i + 1] === " " || str[i + 1] === "\t") {
        return i;
      }
    }
  }
  return -1;
}

/**
 * Get the indentation level of a line
 */
function getIndent(line) {
  let count = 0;
  for (const c of line) {
    if (c === " ") count++;
    else if (c === "\t") count += 2;
    else break;
  }
  return count;
}

/**
 * Parse a YAML scalar value
 */
function parseScalar(value) {
  if (value === null || value === undefined) return null;
  const v = value.trim();

  if (v === "null" || v === "~") return null;
  if (v === "true") return true;
  if (v === "false") return false;

  // Quoted string
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    const inner = v.slice(1, -1);
    if (v.startsWith('"')) {
      return inner
        .replace(/\\n/g, "\n")
        .replace(/\\r/g, "\r")
        .replace(/\\t/g, "\t")
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, "\\");
    }
    return inner.replace(/''/g, "'");
  }

  // Number
  if (/^-?\d+$/.test(v)) return parseInt(v, 10);
  if (/^-?\d+\.\d+$/.test(v)) return parseFloat(v);
  if (/^-?\d+e[+-]?\d+$/i.test(v)) return parseFloat(v);

  // Remove inline comment
  const commentIdx = v.indexOf(" #");
  if (commentIdx > 0) {
    return v.slice(0, commentIdx).trim();
  }

  return v;
}
