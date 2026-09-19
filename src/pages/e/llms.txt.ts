import { groupDocs, groups, publicDocPath } from "../../components/e/docs/data";

/** Public product facts and primary documentation for assistants and readers. */
export function GET() {
  return new Response(
    `# e

e is the coding agent you can put anywhere, built by Intuitum.
It ships as a Rust binary and supports multiple model providers, session trees,
automatic compaction, executable JSONL extensions, JSON/RPC, and a Rust SDK.
Tools run with the user's permissions. Directory trust is not a sandbox.

- [Home](https://e.intuitum.sh/)
- [Changelog](https://e.intuitum.sh/changelog)
- [Contact](https://e.intuitum.sh/contact)

${groups
  .map(
    (group) =>
      `${group.title}:\n${groupDocs(group.slug)
        .map(
          (entry) =>
            `- [${entry.title}](https://e.intuitum.sh${publicDocPath(entry.route)}): ${entry.description}`,
        )
        .join("\n")}`,
  )
  .join("\n")}
- [Legal](https://e.intuitum.sh/legal)
- [Software license](https://e.intuitum.sh/legal/license)
- [Privacy](https://e.intuitum.sh/legal/privacy)
- [Safety and privacy](https://e.intuitum.sh/legal/safety)
- [Source](https://github.com/arocomputer/e)
- [Terms](https://e.intuitum.sh/legal/terms)
- [Report a vulnerability](https://e.intuitum.sh/legal/report-vulnerability)
`,
    { headers: { "Content-Type": "text/plain" } },
  );
}
