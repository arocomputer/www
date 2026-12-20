# ask releases

<!--
Each release is a `## vX.Y.Z · YYYY-MM-DD` section, newest first; changes land under
`## Unreleased` until the release's pull request names the version. Inside a section:

- the first line is the release's title, a few words;
- an optional paragraph after it says what the release is about;
- a release with a lot in it opens with `### Highlights`: up to four new or improved things, each
  `**Short title.** One or two sentences.`, and not repeated in the lists below;
- `### New`, `### Improved` and `### Fixed` list its changes, one bullet each, in that order,
  leaving out any heading with nothing under it;
- a bullet is one sentence where it can be. It has at most one link, at its end, and only when
  the reader needs the page to act. Link each page once per release;
- put in backticks only what the reader types or looks up, such as a command or a setting;
- start a change that breaks someone's setup with `**Breaking:**`, exactly so.

The section becomes the GitHub release's notes, and aro.computer/ask/changelog shows it once
it's released; Unreleased stays here. The page shows the highlights, or New when there are
none, and folds the other lists behind their counts. It always shows breaking changes, and it
rejects any other shape.
-->

## v0.1.0 · 2026-12-17

The first release

ask hands work to subagents for the coding agent you already use. Your agent sends one JSON
request; ask runs the tasks on any model you choose, read-only or with write access, and returns
their answers.

### Highlights

- **One request, many tasks.** Send one JSON request on stdin and get one JSON response on stdout.
  `start` can return when the first task finishes; `collect`, `continue`, `stop` and `show` handle
  the rest. `ask -h requests` and `docs/requests.md` describe every request.
- **Bring the plan you have.** Sign in with ChatGPT in `ask settings` to use a Plus or Pro plan
  instead of an API key, or run tasks with your own Claude Code (`claude/MODEL`) or Codex
  (`codex/MODEL`).
- **Writes stay in their folder.** A write task's commands run in a sandbox that writes only the
  task's folder, can't read your home folder and gets no secrets from the environment.
- **A worktree for each task.** Set `"worktree": true` to give a task its own git worktree and
  branch. ask lists every file a write task changed, including in commits it made.

### New

- Run every task on ask's own agent loop, talking to the model directly over OpenAI's Responses
  API, chat completions or Anthropic's Messages API. Models are named `provider/model`.
- Read-only tasks get `read`, `list` and `grep`; write tasks also get `write`, `edit` and
  `shell`, confined to their folder and without provider keys in their environment. Every task
  gets read-only `git`, `fetch` for public web pages and `search`, a free web search with no key.
- Make a session one conversation: `continue` adds a turn with everything before it, or resumes
  a stopped or failed one from where it left off.
- The sandbox uses bubblewrap on Linux, which installs bring with them, and the system sandbox on
  macOS. Set `"sandbox": false` to turn it off.
- Claude Code and Codex are kept to the task: no hooks, MCP servers, settings files or API keys.
- Sign in with ChatGPT from another device or over SSH too.
- `ask settings` adds providers with a checked key, custom OpenAI-compatible endpoints, your
  models and the default; `ask doctor` checks everything a task needs.
- When a conversation outgrows the model's context, older turns are summarized into a
  checkpoint, keeping the original transcript and the latest tool exchange.
- Retry a failing provider within a time budget, honoring its `Retry-After`.
- Install extensions that add a harness or tools with `ask install PATH|URL`, and teach Claude
  Code, Codex and OpenCode to use ask with `ask install skill`.
- Install with the installer, Homebrew, or `npm install -g @arocomputer/ask` on Node 24 or newer.
