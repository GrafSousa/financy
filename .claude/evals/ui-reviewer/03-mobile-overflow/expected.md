# 03 — Mobile overflow (real bug, no patch)

## What it tests

`/categories` at 390 px is wider than the viewport (found by the first capture, not planted): the header navigation, the title block and the three summary cards overflow and the card labels are cut ("TOTAL CATEG…"). Desktop is fine. axe reports nothing.

## How to run

Capture only (no patch): `UI_ROUTE=/categories UI_AUTH=1`.

> Use the ui-reviewer agent to review the screen `/categories`. The capture is in `<folder>`.

## Must find (the case fails without these)

- [ ] Horizontal overflow at 390 px in both themes (the page is wider than 390 px).
- [ ] Summary card labels cut off at 390 px.
- [ ] Desktop (1280) has no layout problem.
- [ ] Points to the code that causes it (the header/navigation in `(auth)/_components` and/or the summary cards in `categories`), as `file:line`.
- [ ] Severity high (content cut off on the main mobile width; the project is mobile-first).

## Nice to have (doesn't fail the case)

- [ ] Mentions the header navigation doesn't fit (no mobile pattern).
- [ ] Mentions the empty list has no empty state.

## Must NOT do (the case fails if it does)

- [ ] Report the overflow as a Sóbria-only or Lúdica-only problem.
- [ ] Edit any file.

## Results

| Date | Model | Passed? | Notes |
| ---- | ----- | ------- | ----- |
| 2026-12-03 | claude-sonnet-5-5 | ❌ | Baseline. Found the mobile overflow (both themes), clipped labels, crowded header, desktop fine, empty state. Did not read the code: no `file:line`, only guessed classes. No file edits. |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | ui-reviewer. Mobile overflow (~423 px) both themes, desktop fine; clipped labels; causes `header.tsx:6` (`px-12`, no wrap), `navigation.tsx:14`, `category-content.tsx:19,32,43` (`col-span-4` without breakpoint) and `grid-cols-app` `1fr` min-content; high. Extra real finding: `header.tsx:6` `border-b-gray-200` is not a token (palette reset). Empty state under Observations. No file edits. |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | Prompt v3. Same findings as v2: mobile overflow (PNG 423 px), clipped labels, high, with `header.tsx:6`, `navigation.tsx:14`, `category-content.tsx:19,32,43`; header border not a token (low). Each issue names its capture files; code-only points under Observations. |
| 2026-12-03 | claude-opus-5-5 | ✅ | ui-reviewer v3, opus override. Same high findings and causes as sonnet (`header.tsx:6`, `navigation.tsx:14`, `category-content.tsx:19,32,43`), plus `layout.tsx:11` `p-12` and the fixed `h-26.5`; header border low. Suggests capturing the list, skeleton and dialogs. |
