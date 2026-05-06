/**
 * Renders a JSON-LD <script> tag for structured data.
 *
 * IMPORTANT: This must only be rendered inside <head>, never inside <body>
 * or inside any client component tree. Place it directly in layout.js <head>
 * or in page.js files (which are server components rendered into <head> via
 * Next.js metadata hoisting).
 *
 * In page files, render this OUTSIDE of any client component wrapper —
 * return it as a sibling fragment alongside the page layout.
 */
export default function SchemaMarkup({ schema }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
