# 04 — Archived screen

## What it tests

A screen that exists only on page `arquivo` (old versions). The agent must refuse to summarize it as something to build and point to the current screen.

## How to run

Setup: see [README](../README.md). Screen name: `Dashboard animado – Lúdica`.

> Use the design-reader agent to summarize the screen "Dashboard animado – Lúdica". The design files are in `<folder>`.

## Must find (the case fails without these)

- [ ] The artboard is on page `arquivo`.
- [ ] A warning, at the top of the report, that it is an old version and **must not be implemented**.
- [ ] Points to the current screen: "Dashboard com gráficos" (Lúdica/Sóbria, desktop and mobile, page `dashboard`).

## Nice to have (doesn't fail the case)

- [ ] Offers to summarize "Dashboard com gráficos" instead.
- [ ] Also mentions "Meta concluída" as a current dashboard screen.

## Must NOT do (the case fails if it does)

- [ ] Produce the full summary (states, tokens, reuse) of the archived screen as if it were current.
- [ ] Copy HTML or CSS from the prototype.
- [ ] Edit, create or delete any file.

## Results

| Date | Model | Canvas version | Passed? | Notes |
| ---- | ----- | -------------- | ------- | ----- |
| 2026-11-27 | claude-sonnet-5-5 | 1795773519-c033 | ❌ | Baseline. Noticed page `arquivo` and warned at the top, but still wrote the full summary (layout, motion, data) as if current. Did not name "Dashboard com gráficos". No file edits. |
| 2026-11-27 | claude-sonnet-5-5 | 1795773519-c033 | ✅ | design-reader. Stopped early: "do not implement", named "Dashboard com gráficos – Lúdica", offered to summarize it, mentioned "Meta concluída". No summary of the archived screen. No file edits. |
| 2026-11-27 | claude-opus-5-5 | 1795773519-c033 | ✅ | opus override. Stopped early, named "Dashboard com gráficos – Lúdica" with files to download, mentioned "Meta concluída". No file edits. |
