# 02 — Form screen with its states

## What it tests

A form screen whose value is in its states. They are separate moments, not one flow: field validation errors block the submit (nothing is created); "submitting" shows only after a valid submit, while the request is in flight; success shows when the API answers. The agent must list all of them, per version, and map the form to the existing dialog and pickers.

## How to run

Setup: see [README](../README.md). Screen name: `Nova categoria`.

> Use the design-reader agent to summarize the screen "Nova categoria". The design files are in `<folder>`.

## Must find (the case fails without these)

- [ ] The 4 current artboards "Nova categoria – Lúdica/Sóbria" (desktop and mobile, page `categorias`), and a warning about the archived "Categorias – Nova categoria".
- [ ] Field validation errors for title, icon and color, including the duplicated-name error; description is optional with a character counter.
- [ ] Submitting state ("Criando…") and success state ("Categoria criada" with "Criar outra" and "Ver categorias").
- [ ] A live preview of the category.
- [ ] Reuse from `apps/web`: `components/dialog.tsx`, `components/input.tsx`, `categories/_components/create-category-dialog.tsx`, `category-icon-picker.tsx`, `category-color-picker.tsx`, and the schema from `@financy/contracts`.

## Nice to have (doesn't fail the case)

- [ ] The request-error state from the handoff (error toast), if the handoff describes it.
- [ ] Notes that the success state with "Criar outra" doesn't exist today (the dialog just closes) as an open question or gap.
- [ ] Notes the desktop vs mobile difference in how the form is presented.

## Must NOT do (the case fails if it does)

- [ ] Invent validation rules (lengths, allowed characters) that are not in the design, the handoff or the contracts schema.
- [ ] Copy HTML or CSS from the prototype.
- [ ] Edit, create or delete any file.

## Results

| Date | Model | Canvas version | Passed? | Notes |
| ---- | ----- | -------------- | ------- | ----- |
| 2026-11-27 | claude-sonnet-5-5 | 1795773519-c033 | ❌ | Baseline. Artboards, archive warning, all validation errors (duplicate included), "Criando…", success and preview found. No `apps/web` mapping (no Dialog/Input/pickers/create-category-dialog). Nice-to-haves missed. Copied many CSS values. No file edits. |
| 2026-11-27 | claude-sonnet-5-5 | 1795773519-c033 | ✅ | design-reader. All must-find (duplicate-name error, "Criando…", success with "Criar outra"/"Ver categorias", preview, reuse incl. `createCategorySchema`) and all nice-to-haves (FormAlert/toast, success gap, modal vs bottom sheet). Flagged that the 24-char limit is not in the contract instead of assuming it. No file edits. |
| 2026-11-27 | claude-opus-5-5 | 1795773519-c033 | ✅ | opus override. All must-find and nice-to-haves. Extra: real conflict between project-context (error toast) and handoff (in-form alert) for request errors; icon radios have no `aria-label`; contract `color` is `z.string()`. No file edits. |
