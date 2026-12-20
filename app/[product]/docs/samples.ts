/** The languages a guide can show a sample in, as its code fences name them. */
export const LANGUAGES = { ts: "TypeScript", go: "Go" } as const;
export type Language = keyof typeof LANGUAGES;

export type Block =
  | { html: string }
  | { code: string; lang?: string }
  | { samples: Record<Language, string> };

/**
 * Join each TypeScript sample with a Go one directly after it, so the page
 * shows the two as one sample with a switch. Any text between them keeps them
 * apart, as does any other order.
 */
export function pair(blocks: Exclude<Block, { samples: unknown }>[]): Block[] {
  const out: Block[] = [];
  for (const block of blocks) {
    const last = out.at(-1);
    if (
      "code" in block &&
      block.lang === "go" &&
      last &&
      "code" in last &&
      last.lang === "ts"
    )
      out[out.length - 1] = { samples: { ts: last.code, go: block.code } };
    else out.push(block);
  }
  return out;
}
