/**
 * Structured data for search engines (schema.org as JSON-LD), so Google can
 * show the Chiro and its activities as what they are. `<` is escaped so a
 * title can never close the script tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
