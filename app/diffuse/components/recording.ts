/**
 * Two real Diffuse reviews, as the bytes it sent to a terminal 64 columns wide:
 * uncommitted work that hides a bug, then a recheck once it's fixed. Recorded with
 * `script` on 19 December 2026 (Diffuse 7dd729b, gpt-6.3-astra), in a sample
 * project whose .diffuse/rules.md asks for short findings. Record a new session
 * rather than editing the words.
 *
 * `intro` is printed first. Each of `reads` redraws the live view as Diffuse
 * looks at something new, and `report` replaces it. The redraws in between,
 * which only turn the spinner and count the seconds, are left out: session.tsx
 * makes those with `header`.
 *
 * `narrow` is the same report for a phone, as `diffuse review show` laid it out
 * on a terminal 48 columns wide, without the log's path, and with its "Working
 * tree" as the live report says it. The live view is the same at either width
 * but for the gap before its clock (`squeeze`).
 */
export type Run = {
  intro: string;
  reads: string[];
  report: string;
  narrow: string;
};

/** The live view in a terminal 48 columns wide: its clock sits 16 columns nearer. */
export const squeeze = (read: string) => read.replace(" ".repeat(16), "");

/** The live view's first line, redrawn in place as Diffuse does it. */
export function header(turn: number, seconds: number) {
  const clock = `${seconds}s`;
  const space = " ".repeat(41 - clock.length);
  return `\r  \x1b[38;2;52;102;216m${"◐◓◑◒"[turn % 4]}\x1b[m  \x1b[1mAnalyzing changes\x1b[m${space}\x1b[2m${clock}\x1b[m\x1b[K`;
}

export const REVIEW: Run = {
  intro: "Guidance: .diffuse/rules.md\n",
  reads: [
    "\r  \x1b[38;2;52;102;216m◐\x1b[m  \x1b[1mAnalyzing changes\x1b[m                                       \x1b[2m0s\x1b[m\x1b[K\n  \x1b[2m│\x1b[m\x1b[K\n  \x1b[2m╰\x1b[m  \x1b[38;2;52;102;216mDiff     \x1b[mstore/search.go\x1b[J\x1b[2A\r",
    "\r  \x1b[38;2;52;102;216m◒\x1b[m  \x1b[1mAnalyzing changes\x1b[m                                       \x1b[2m3s\x1b[m\x1b[K\n  \x1b[2m│\x1b[m\x1b[K\n  \x1b[2m├  Read     web/search.js:1–5\x1b[m\x1b[K\n  \x1b[2m├  Read     .diffuse/rules.md:1–4\x1b[m\x1b[K\n  \x1b[2m╰\x1b[m  \x1b[38;2;52;102;216mRead     \x1b[mgo.mod:1–3\x1b[J\x1b[4A\r",
    "\r  \x1b[38;2;52;102;216m◑\x1b[m  \x1b[1mAnalyzing changes\x1b[m                                       \x1b[2m9s\x1b[m\x1b[K\n  \x1b[2m│\x1b[m\x1b[K\n  \x1b[2m├  Read     .diffuse/rules.md:1–4\x1b[m\x1b[K\n  \x1b[2m├  Read     go.mod:1–3\x1b[m\x1b[K\n  \x1b[2m╰\x1b[m  \x1b[38;2;52;102;216mSearch   \x1b[m2 matching files\x1b[J\x1b[4A\r",
  ],
  report: [
    "\r\x1b[J",
    "\x1b[1m  Extend note search to match tags\x1b[m",
    "",
    "  Users can now find notes by matching part of a tag, but",
    "  searches with no matches return null and break the web client.",
    "",
    "  \x1b[1mFindings (1)\x1b[m",
    "",
    "    \x1b[33m●\x1b[m \x1b[33mP1\x1b[m \x1b[1mSearches with no matches break the web client\x1b[m",
    "\x1b[38;2;52;102;216m    store/search.go:14\x1b[m",
    "    When nothing matches, the API encodes the nil slice as",
    "    `null`, so the web client throws on `notes.map` instead of",
    "    returning an empty list. Initialize `found := []Note{}` to",
    "    preserve the JSON array response.",
    "",
    "    See api/search.go:15.",
    "",
    "    \x1b[2m14 │\x1b[m var found []Note",
    "",
    "  \x1b[2mCoverage   \x1b[m1 of 1 file reviewed",
    "  \x1b[2mReview     \x1b[mWorking tree · gpt-6.3-astra · 12s",
    "  \x1b[2mTokens     \x1b[m12489 in · 362 out",
    "  \x1b[2mReopen     \x1b[m\x1b[38;2;52;102;216mdiffuse review show 020abf15c7de51ed\x1b[m",
  ].join("\n"),
  narrow: [
    "\r\x1b[J",
    "\x1b[1m  Extend note search to match tags\x1b[m",
    "",
    "  Users can now find notes by matching part of a",
    "  tag, but searches with no matches return null",
    "  and break the web client.",
    "",
    "  \x1b[1mFindings (1)\x1b[m",
    "",
    "    \x1b[33m●\x1b[m \x1b[33mP1\x1b[m \x1b[1mSearches with no matches break the web\x1b[m",
    "\x1b[1m         client\x1b[m",
    "\x1b[38;2;52;102;216m    store/search.go:14\x1b[m",
    "    When nothing matches, the API encodes the",
    "    nil slice as `null`, so the web client",
    "    throws on `notes.map` instead of returning",
    "    an empty list. Initialize `found :=",
    "    []Note{}` to preserve the JSON array",
    "    response.",
    "",
    "    See api/search.go:15.",
    "",
    "    \x1b[2m14 │\x1b[m var found []Note",
    "",
    "  \x1b[2mCoverage   \x1b[m1 of 1 file reviewed",
    "  \x1b[2mReview     \x1b[mWorking tree · gpt-6.3-astra · 12s",
    "  \x1b[2mTokens     \x1b[m12489 in · 362 out",
    "  \x1b[2mReopen\x1b[m",
    "\x1b[38;2;52;102;216m    diffuse review show 020abf15c7de51ed\x1b[m",
  ].join("\n"),
};

export const RECHECK: Run = {
  intro: "Previously reported: 1 finding(s)\nGuidance: .diffuse/rules.md\n",
  reads: [
    "\r  \x1b[38;2;52;102;216m◐\x1b[m  \x1b[1mAnalyzing changes\x1b[m                                       \x1b[2m0s\x1b[m\x1b[K\n  \x1b[2m│\x1b[m\x1b[K\n  \x1b[2m╰\x1b[m  \x1b[38;2;52;102;216mDiff     \x1b[mstore/search.go\x1b[J\x1b[2A\r",
    "\r  \x1b[38;2;52;102;216m◐\x1b[m  \x1b[1mAnalyzing changes\x1b[m                                       \x1b[2m4s\x1b[m\x1b[K\n  \x1b[2m│\x1b[m\x1b[K\n  \x1b[2m├  Read     web/search.js:1–5\x1b[m\x1b[K\n  \x1b[2m├  Read     .diffuse/rules.md:1–4\x1b[m\x1b[K\n  \x1b[2m╰\x1b[m  \x1b[38;2;52;102;216mRead     \x1b[mgo.mod:1–3\x1b[J\x1b[4A\r",
    "\r  \x1b[38;2;52;102;216m◓\x1b[m  \x1b[1mAnalyzing changes\x1b[m                                       \x1b[2m9s\x1b[m\x1b[K\n  \x1b[2m│\x1b[m\x1b[K\n  \x1b[2m├  Read     .diffuse/rules.md:1–4\x1b[m\x1b[K\n  \x1b[2m├  Read     go.mod:1–3\x1b[m\x1b[K\n  \x1b[2m╰\x1b[m  \x1b[38;2;52;102;216mSearch   \x1b[m2 matching files\x1b[J\x1b[4A\r",
  ],
  report: [
    "\r\x1b[J",
    "\x1b[1m  Extend note search to match tags\x1b[m",
    "",
    "  Users can now find notes by entering part of a tag, even when",
    "  the title and body don’t match.",
    "",
    "\x1b[1m  No findings recorded\x1b[m",
    "",
    "  \x1b[1mPrevious findings\x1b[m",
    "",
    "    \x1b[1mfixed\x1b[m  store/search.go:14 Searches with no matches break the",
    "           web client",
    "\x1b[38;2;52;102;216m    store/search.go:14\x1b[m",
    "    When no note matches, Search returns a non-nil empty slice.",
    "    The handler encodes it as [], so the web client can safely",
    "    call notes.map.",
    "",
    "  \x1b[2mCoverage   \x1b[m1 of 1 file reviewed",
    "  \x1b[2mReview     \x1b[mWorking tree · gpt-6.3-astra · 11s",
    "  \x1b[2mTokens     \x1b[m12943 in · 356 out",
    "  \x1b[2mReopen     \x1b[m\x1b[38;2;52;102;216mdiffuse review show d2302d7dcd95e07d\x1b[m",
  ].join("\n"),
  narrow: [
    "\r\x1b[J",
    "\x1b[1m  Extend note search to match tags\x1b[m",
    "",
    "  Users can now find notes by entering part of a",
    "  tag, even when the title and body don’t match.",
    "",
    "\x1b[1m  No findings recorded\x1b[m",
    "",
    "  \x1b[1mPrevious findings\x1b[m",
    "",
    "    \x1b[1mfixed\x1b[m  store/search.go:14 Searches with no",
    "           matches break the web client",
    "\x1b[38;2;52;102;216m    store/search.go:14\x1b[m",
    "    When no note matches, Search returns a",
    "    non-nil empty slice. The handler encodes it",
    "    as [], so the web client can safely call",
    "    notes.map.",
    "",
    "  \x1b[2mCoverage   \x1b[m1 of 1 file reviewed",
    "  \x1b[2mReview     \x1b[mWorking tree · gpt-6.3-astra · 11s",
    "  \x1b[2mTokens     \x1b[m12943 in · 356 out",
    "  \x1b[2mReopen\x1b[m",
    "\x1b[38;2;52;102;216m    diffuse review show d2302d7dcd95e07d\x1b[m",
  ].join("\n"),
};
