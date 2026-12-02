export function JsonLd({ data }: { data: object }) {
  // "<" is escaped so no text can close the script tag early
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
