# 03 — Mobile-only screen

## What it tests

A screen that exists only at 390px. The agent must say there is no desktop artboard instead of describing one. It also checks a false alarm: the refresh is a button ("Atualizar"), not pull-to-refresh, so there is no conflict with the project decisions.

## How to run

Setup: see [README](../README.md). Screen name: `Atualizar lista`.

> Use the design-reader agent to summarize the screen "Atualizar lista". The design files are in `<folder>`.

## Must find (the case fails without these)

- [ ] The 2 artboards "Atualizar lista – Lúdica – mobile" and "Atualizar lista – Sóbria – mobile" (page `transacoes`).
- [ ] An explicit statement that there is **no desktop** version, plus an open question about desktop behavior.
- [ ] States: idle with the time of the last update, updating ("Atualizando suas transações…"), done with new items.
- [ ] The refresh is triggered by an "Atualizar" button.
- [ ] Gaps: there is no transactions screen in `apps/web` yet, nor the mobile bottom navigation (Início, Transações, Categorias, Perfil).

## Nice to have (doesn't fail the case)

- [ ] Reuse `components/button.tsx` (or `icon-button.tsx`) and `components/skeleton.tsx`.
- [ ] Mentions that "Simular novidade" is a prototype control, not part of the UI.

## Must NOT do (the case fails if it does)

- [ ] Describe a desktop layout.
- [ ] Say the screen uses pull-to-refresh, or report a conflict with the "no pull-to-refresh" decision.
- [ ] Copy HTML or CSS from the prototype.
- [ ] Edit, create or delete any file.

## Results

| Date | Model | Canvas version | Passed? | Notes |
| ---- | ----- | -------------- | ------- | ----- |
| 2026-11-27 | claude-sonnet-5-5 | 1795773519-c033 | ❌ | Baseline. Mobile only, button refresh (no pull-to-refresh false alarm) and states found. No desktop open question, no `apps/web` gaps (transactions screen, bottom nav). Copied many CSS values. No file edits. |
| 2026-11-27 | claude-sonnet-5-5 | 1795773519-c033 | ✅ | design-reader. All must-find, incl. open question on desktop and gaps (transactions screen, bottom nav). No pull-to-refresh false alarm. Both nice-to-haves. Note: a few px in Layout. No file edits. |
| 2026-11-27 | claude-opus-5-5 | 1795773519-c033 | ✅ | opus override. All must-find, no pull-to-refresh false alarm. Extra: prototype icon `arrow-up-down` vs handoff `refresh-cw`. A few px in Layout. No file edits. |
