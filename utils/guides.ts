/** Ask's reading order. Filenames match the Ask repo so Markdown links stay portable. */
export const guides = [
  { file: "overview", slug: "what-is-ask", title: "What is Ask?" },
  { file: "install", slug: "install", title: "Install Ask" },
  { file: "first", slug: "first-request", title: "Your first request" },
  {
    file: "models",
    slug: "models",
    title: "Models and providers",
    group: "Using Ask",
  },
  { file: "sessions", slug: "sessions", title: "Sessions" },
  {
    file: "permissions",
    slug: "permissions",
    title: "Permissions and worktrees",
  },
  { file: "agents", slug: "agents", title: "Claude Code and Codex" },
  { file: "commands", slug: "commands", title: "Commands", group: "Reference" },
  { file: "requests", slug: "requests", title: "JSON requests" },
  { file: "settings", slug: "settings", title: "Settings" },
  { file: "extensions", slug: "extensions", title: "Extensions" },
  {
    file: "migration",
    slug: "migration",
    title: "Upgrading from the Go version",
  },
];

/** The canonical route for a guide, without any section fragment. */
export function guidePath(slug: string) {
  return `/ask/docs/${slug}`;
}
