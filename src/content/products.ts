/**
 * Software Aro publishes, in reading order. List only what people can find on
 * Aro's GitHub. IDs stay stable: `/products#id` links use them. `icon` is a
 * path for a 16×16 outline drawn with `currentColor`.
 */

export const products = [
  {
    id: "ask",
    name: "Ask",
    category: "Agent delegation",
    href: "/ask",
    source: "https://github.com/arocomputer/ask",
    icon: "M2.5 3.5h11v7.5H7.5l-3 2.5V11h-2Z",
    description:
      "Ask hands tasks to coding agents on the models you choose. Work from your terminal or another agent, run tasks in parallel, and return to each conversation with its history and reported usage in view.",
  },
  {
    id: "diffuse",
    name: "Diffuse",
    category: "Code review",
    href: "/diffuse",
    source: "https://github.com/arocomputer/diffuse",
    icon: "M10 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
    description:
      "Diffuse reviews pull requests with the surrounding codebase in view. It looks beyond the changed lines to how the code fits together, so the review reflects the system you're actually working on.",
  },
];
