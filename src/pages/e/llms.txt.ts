import { groupDocs, groups } from "@/sites/e/components/docs/data";

/** Public product facts and primary documentation for assistants and readers. */
export function GET() {
  return new Response(
    `# e

e is the coding agent you can put anywhere, built by Aro.
It ships as a Rust binary and supports multiple model providers, session trees,
automatic compaction, executable JSONL extensions, JSON/RPC, and a Rust SDK.
Tools run with the user's permissions. Directory trust is not a sandbox.

- [Home](https://e.aro.computer)
- [Contact](mailto:contact@aro.computer)

${groups
  .map(
    (group) =>
      `${group.title}:\n${groupDocs(group.slug)
        .map(
          (entry) =>
            `- [${entry.title}](https://e.aro.computer${entry.route}): ${entry.description}`,
        )
        .join("\n")}`,
  )
  .join("\n")}

Legal and source:
- [Legal](https://e.aro.computer/legal)
- [Software license](https://e.aro.computer/legal/license)
- [Privacy](https://e.aro.computer/legal/privacy)
- [Safety and privacy](https://e.aro.computer/legal/safety)
- [Source](https://github.com/arocomputer/e)
- [Terms](https://e.aro.computer/legal/terms)
- [Report a vulnerability](https://e.aro.computer/legal/report-vulnerability)
`,
    { headers: { "Content-Type": "text/plain" } },
  );
}
