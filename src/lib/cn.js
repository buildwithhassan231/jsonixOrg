/**
 * Utility to join class names and collapse whitespace.
 * Prevents hydration mismatches from multi-line template literals.
 * @param {...string} classes
 * @returns {string}
 */
export function cn(...classes) {
  return classes
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
