/** Markdown imports are their text (the Turbopack rule in next.config.ts). */
declare module "*.md" {
  const text: string;
  export default text;
}
