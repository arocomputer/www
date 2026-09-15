/** Public product facts and primary documentation for assistants and readers. */
export function GET() {
  return new Response(
    `# e

e is a small, extensible coding agent for the terminal, built by Intuitum.
It ships as a Rust binary and supports multiple model providers, session trees,
automatic compaction, executable JSONL extensions, JSON/RPC, and a Rust SDK.
Tools run with the user's permissions. Directory trust is not a sandbox.

- [Home](https://e.intuitum.sh/)
- [Changelog](https://e.intuitum.sh/changelog)
- [Contact](https://e.intuitum.sh/contact)
- [Getting started](https://e.intuitum.sh/docs)
- [Models and providers](https://e.intuitum.sh/docs/models)
- [Sessions](https://e.intuitum.sh/docs/sessions)
- [Customization](https://e.intuitum.sh/docs/customization)
- [Instructions](https://e.intuitum.sh/docs/instructions)
- [Prompt templates](https://e.intuitum.sh/docs/prompts)
- [Skills](https://e.intuitum.sh/docs/skills)
- [Packages](https://e.intuitum.sh/docs/packages)
- [Automation](https://e.intuitum.sh/docs/automation)
- [Legal](https://e.intuitum.sh/legal)
- [Software license](https://e.intuitum.sh/legal/license)
- [Privacy](https://e.intuitum.sh/legal/privacy)
- [Safety and privacy](https://e.intuitum.sh/legal/safety)
- [Source](https://github.com/intuitums/e)
- [Terms](https://e.intuitum.sh/legal/terms)
- [Report a vulnerability](https://e.intuitum.sh/legal/report-vulnerability)
`,
    { headers: { "Content-Type": "text/plain" } },
  );
}
