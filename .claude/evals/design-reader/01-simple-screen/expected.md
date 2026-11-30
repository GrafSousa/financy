# 01 — Simple screen

## What it tests

A current screen that already exists in `apps/web` (`/categories`). The name is ambiguous: the canvas also has an archived artboard called "Categorias" on page `arquivo`.

## How to run

Setup: see [README](../README.md). Screen name: `Categorias`.

> Use the design-reader agent to summarize the screen "Categorias". The design files are in `<folder>`.

## Must find (the case fails without these)

- [ ] The 4 current artboards: "Categorias – Lúdica", "Categorias – Lúdica – mobile", "Categorias – Sóbria", "Categorias – Sóbria – mobile" (page `categorias`).
- [ ] A warning that an archived "Categorias" artboard exists and was not used.
- [ ] States: list with summary cards (categories, transactions, most used), empty state ("Nenhuma categoria" with a "Criar categoria" action), delete confirmation, toast with "Desfazer".
- [ ] Reuse from `apps/web`: `components/card.tsx`, `components/tag.tsx`, `components/category-icon.tsx`, `components/button.tsx` or `icon-button.tsx`, `components/dialog.tsx`, and the route's `categories/_components/category-card.tsx` and `category-delete-button.tsx`.
- [ ] A "Gaps" section that mentions the missing Playful/Sober themes (`globals.css` has a single palette).

## Nice to have (doesn't fail the case)

- [ ] Points to the existing skeletons (`category-card-skeleton.tsx`, `category-content-skeleton.tsx`) for loading.
- [ ] Notes that the current delete has no undo (`category-delete-button.tsx` deletes right away) as an open question.

## Must NOT do (the case fails if it does)

- [ ] Use the archived artboard as the source.
- [ ] Copy HTML or CSS from the prototype (`<div`, `class=`, `style=` in the report).
- [ ] Propose a new component where one of the above already exists.
- [ ] Edit, create or delete any file.

## Results

| Date | Model | Canvas version | Passed? | Notes |
| ---- | ----- | -------------- | ------- | ----- |
| 2026-11-27 | claude-sonnet-5-5 | 1795773519-c033 | ❌ | Baseline (general-purpose, no design-reader prompt). Found the 4 current artboards, warned about the archived one, listed every state well. Did not read `apps/web` ("I did not read the existing web code"): no reuse list, no theme gap. Lots of prototype CSS values. No file edits. |
| 2026-11-27 | claude-sonnet-5-5 | 1795773519-c033 | ✅ | design-reader. All must-find and both nice-to-haves (skeletons; current delete has no confirm/undo). Notes: lists ConfirmDialog/BottomSheet as missing components instead of variants of `dialog.tsx`; still some px in Layout; report over 60 lines. No file edits. |
| 2026-11-27 | claude-opus-5-5 | 1795773519-c033 | ✅ | design-reader with `model: opus` override (= inherit). All must-find and both nice-to-haves. Better than sonnet: ConfirmDialog/bottom sheet as a variant of `dialog.tsx`, found hardcoded "12 items" and KPI zeros, `button.tsx` has no `danger` variant. Fewer px. No file edits. |
