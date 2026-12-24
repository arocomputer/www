---
name: review
description: Review the current Aro site change before a pull request.
disable-model-invocation: true
---

# Review

Review the current branch against `origin/main`, including uncommitted files. Read the changed code and its tests. Look for bugs, missing tests, stale comments or docs, broken rules in `AGENTS.md`, design or accessibility regressions, contract or legal wording changes, unnecessary complexity and accidental debug code.

Do not edit files. Report findings by file and line, strongest first, with a concrete failure or rule for each. If the change is clean, say so and name the checks you inspected.
