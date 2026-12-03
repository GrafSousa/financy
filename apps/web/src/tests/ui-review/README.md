# ui-review capture

Input for the `ui-reviewer` subagent. For one screen, it saves a full-page PNG and an axe report (WCAG 2.1 A/AA) for each theme (Lúdica, Sóbria) and width (390 px, 1280 px). It is not part of the e2e suite and doesn't run in CI.

Use the Node version in `.nvmrc` (e.g. `nvm use`): on an older Node the API dev server fails with `ERR_REQUIRE_CYCLE_MODULE`. It reuses the e2e orchestrator (Postgres on 5433, API on 3334, web on 3001), so the e2e database is cleaned before each capture and only synthetic data exists.

```bash
UI_ROUTE=/sign-in UI_OUT_DIR=/absolute/path/outside/the/repo pnpm ui:capture:web
```

| Variable | Required | Meaning |
| --- | --- | --- |
| `UI_ROUTE` | yes | Path of the screen, e.g. `/categories`. |
| `UI_OUT_DIR` | yes | Absolute folder for the output. Use a scratch folder, never the repository. |
| `UI_AUTH` | no | `1` creates a synthetic account and signs in first (screens under `(auth)`). |
| `UI_STATE` | no | `submit-empty` also captures the screen after submitting the form with every field empty. |

Output: `<theme>-<mobile|desktop>[-submit-empty].png` and `.axe.json` (rule id, impact, the failing elements and why).
