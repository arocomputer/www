/** Allow web/mail links and relative URLs after parsing the browser's scheme.
 * @param {unknown} value
 */
export function safeUrl(value) {
  if (typeof value !== "string") return false;
  if (
    [...value].some(
      (character) =>
        character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127,
    )
  )
    return false;
  try {
    return ["http:", "https:", "mailto:"].includes(
      new URL(value, "https://e.aro.computer/").protocol,
    );
  } catch {
    return false;
  }
}
