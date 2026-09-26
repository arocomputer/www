import {
  groupDocs,
  groups,
  publicDocPath,
} from "@/sites/e/components/docs/data";

/** Public product facts and primary documentation for assistants and readers. */
export function GET() {
  return new Response(
    `# e

e is the coding agent you can put anywhere, built by Aro.
It ships as a Rust binary and supports multiple model providers, session trees,
automatic compaction, executable JSONL extensions, JSON/RPC, and a Rust SDK.
Tools run with the user's permissions. Directory trust is not a sandbox.

- [Home](https://aro.computer/e)
- [Changelog](https://aro.computer/e/changelog)
- [Contact](https://aro.computer/e/contact)

${groups
  .map(
    (group) =>
      `${group.title}:\n${groupDocs(group.slug)
        .map(
          (entry) =>
            `- [${entry.title}](https://aro.computer/e${publicDocPath(entry.route)}): ${entry.description}`,
        )
        .join("\n")}`,
  )
  .join("\n")}
- [Legal](https://aro.computer/e/legal)
- [Software license](https://aro.computer/e/legal/license)
- [Privacy](https://aro.computer/e/legal/privacy)
- [Safety and privacy](https://aro.computer/e/legal/safety)
- [Source](https://github.com/arocomputer/e)
- [Terms](https://aro.computer/e/legal/terms)
- [Report a vulnerability](https://aro.computer/e/legal/report-vulnerability)
`,
    { headers: { "Content-Type": "text/plain" } },
  );
}
