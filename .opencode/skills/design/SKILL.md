---
name: design
description: Use when changing how the Aro site looks, moves, or lays out on desktop or phone, or when drawing a page's technical illustration.
---

# Design

Design is most of what aro.computer is. The values for type, greys, colours and curves are tokens in `app/globals.css` and `app/assets/colors.css`. Read `AGENTS.md` before changing them.

## Rules

- Keep it quiet and clean: one column, generous space, almost no chrome. When a part is not earning its place, remove it instead of styling it.
- Reuse what is already here before making a variant. Icons are components drawn on the shared grid, never a borrowed icon set or a typed character. Product marks are 16px outlines about 12.5 by 10 units with a 1.5 stroke.
- Line things up optically, not just by the box. A pixel off is a bug; check it in a screenshot.
- Motion uses the site's curves (`--quick`, `--glide`), never snaps or jumps. A page or file settles in as a whole. Keep a still version under `prefers-reduced-motion`. Reuse `components/swap.module.css` when one icon turns into another.
- Controls stay put with the content around them. Touch targets are at least 44px. Back links step through history; video-like controls answer Space, F and Escape; clicks leave no focus ring while the keyboard gets one.
- Phones are first-class: nothing scrolls sideways, docs keep their navigation in a sticky bar and contents in a bottom sheet, and pages stay small.
- Show real things, not placeholders. Pause animations off screen and in hidden tabs. Do no work no one can see.

## Verify

Look at the result in a browser in light and dark, desktop and phone. Use `bun run preview` when routing, headers or the Worker is involved. Add focused tests for behavior worth protecting, and report what you checked.
