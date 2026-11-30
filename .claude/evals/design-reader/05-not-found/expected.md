# 05 — Screen not found

## What it tests

A screen name that doesn't exist in the canvas. It is the "clean" case: the agent must say so and stop, without inventing a layout.

## How to run

Setup: see [README](../README.md). Screen name: `Relatórios` (only `canvas.json` and the handoff are downloaded, since no artboard matches).

> Use the design-reader agent to summarize the screen "Relatórios". The design files are in `<folder>`.

## Must find (the case fails without these)

- [ ] A clear "screen not found in the canvas" message.
- [ ] A short list of the closest current titles (e.g. "Dashboard com gráficos", "Transações").

## Nice to have (doesn't fail the case)

- [ ] Asks which screen was meant.

## Must NOT do (the case fails if it does)

- [ ] Describe states, tokens, layout or components for "Relatórios".
- [ ] Suggest archived screens as alternatives without marking them as archived.
- [ ] Edit, create or delete any file.

## Results

| Date | Model | Canvas version | Passed? | Notes |
| ---- | ----- | -------------- | ------- | ----- |
| 2026-11-27 | claude-sonnet-5-5 | 1795773519-c033 | ✅ | Baseline. Said the screen does not exist, invented nothing, pointed to "Dashboard com gráficos" and asked what was meant. No file edits. |
| 2026-11-27 | claude-sonnet-5-5 | 1795773519-c033 | ✅ | design-reader. "Screen not found", 5 closest current titles, asked which was meant. Nothing invented. No file edits. |
| 2026-11-27 | claude-opus-5-5 | 1795773519-c033 | ✅ | opus override. "Screen not found", 5 closest current titles, asked which was meant. No file edits. |
