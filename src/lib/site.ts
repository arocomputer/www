/** Canonical identity shared by document metadata and machine-readable indexes. */
export const siteUrl = "https://aro.computer";
export const siteDescription =
  "Aro is an independent software company building tools in the open.";

/** Escape text and attribute values when serializing sitemap and RSS XML. */
export function escapeXml(value: string): string {
  return value.replace(
    /[<>&"']/g,
    (character) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[character]!,
  );
}
