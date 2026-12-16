<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# @financy/web — Technical guide (Next.js)

Frontend in **Next.js 16.3 (App Router, Turbopack)** + **React 19**. Data fetching happens on the client, with TanStack Query, against the Nest API, authenticated by a session cookie. There are no Server Actions or Route Handlers.

## Next.js documentation

The official documentation **for the installed version** is in `apps/web/node_modules/next/dist/docs/`, with the same structure as https://nextjs.org/docs. Read the matching guide before using any Next API. Most relevant entry points for this project:

| Topic | File in `node_modules/next/dist/docs/01-app/` |
| --- | --- |
| Project structure, route groups, private `_` folders | `01-getting-started/02-project-structure.md` |
| Layouts and pages (`LayoutProps`, `PageProps`) | `01-getting-started/03-layouts-and-pages.md` |
| Links and navigation | `01-getting-started/04-linking-and-navigating.md` |
| Server vs Client Components | `01-getting-started/05-server-and-client-components.md` |
| Data fetching / mutations | `01-getting-started/06-fetching-data.md`, `07-mutating-data.md` |
| CSS / Tailwind | `01-getting-started/11-css.md` |
| Fonts (`next/font`) | `01-getting-started/13-fonts.md` |
| Metadata | `01-getting-started/14-metadata-and-og-images.md` |
| **Proxy** (formerly middleware) | `01-getting-started/16-proxy.md` and `03-api-reference/03-file-conventions/` |
| Authentication | `02-guides/authentication.md` |
| Environment variables | `02-guides/environment-variables.md` |
| Forms | `02-guides/forms.md` |
| Testing (Playwright) | `02-guides/testing/playwright.md` |
| Configuration (`typedRoutes`, `distDir`) | `03-api-reference/05-config/` |
| Glossary | `04-glossary.md` |

To search for something specific: `grep -ril "<term>" node_modules/next/dist/docs/01-app`.

## Structure

```
src/
├── app/
│   ├── layout.tsx                # Root layout: Inter font, globals.css, <Providers>
│   ├── page.tsx                  # Component showcase (not the real home)
│   ├── (public)/                 # No login: centered layout with logo
│   │   ├── _components/auth-card.tsx
│   │   └── sign-in/ and register/ # page.tsx + form.tsx (+ *.e2e-spec.ts)
│   └── (auth)/                   # Logged in: layout with <Header> + <main> + <BottomNav> (below md)
│       ├── _components/          # header, navigation, nav-link, bottom-nav
│       ├── dashboard/page.tsx
│       └── categories/page.tsx + _components/
├── components/                   # Design system (Button, IconButton, Input, Dialog, Card, Panel, Tag, Skeleton, CategoryIcon)
├── hooks/                        # use<Resource>Api.ts: TanStack Query hooks per resource
├── services/http/                # HttpClient (interface), FetchClient, <resource>/index.ts
├── providers/                    # ApiProvider, QueryProvider, Providers (includes <Toaster>)
├── models/                       # API response types (e.g. Category)
├── env/index.ts                  # Zod validation of env vars (imported in next.config.ts)
├── proxy.ts                      # Route protection by cookie
├── styles/globals.css            # Tailwind v4 + @theme tokens
└── tests/e2e/                    # Playwright infra, fixtures and orchestration
```

## Patterns

### Routing and pages
- **Route groups**: `(public)` for screens without a session and `(auth)` for logged-in screens, each with its own `layout.tsx`.
- Components used by a single route live in `_components/` (private folder, outside routing). The page's form lives in `form.tsx`, next to `page.tsx`.
- `page.tsx` and `layout.tsx` are thin **Server Components** that only compose. Interactivity lives in `'use client'` components (forms, dialogs, lists with queries, navigation with `usePathname`).
- `typedRoutes: true`: the `href` of `Link`/`router` is type-checked. Use the global helpers `LayoutProps<'/route'>` / `PageProps<'/route'>`.
- `src/proxy.ts` (Next 16 convention that replaces `middleware.ts`): without the `__Host-financy-session` cookie, redirects to `/sign-in`; with the cookie on a public route, redirects to `/dashboard`. New public route → add it to `publicRoutes`.
- Active navigation: `Navigation` compares `usePathname()` with the route and passes `variant='active' | 'default'` to `NavLink`.

### HTTP layer (`services/http`)
- `HttpClient` is an interface (`get`, `post`, `put`, `delete`). `FetchClient` implements it with `fetch`, `credentials: 'include'`, JSON and an `undefined` return for 204/no body. On 401 (outside `/sessions`), it calls `/sign-out` and redirects to `/sign-in`.
- Each resource has `services/http/<resource>/index.ts` with: an `XApi` interface, an `XApiImpl` class (receives `HttpClient` in the constructor, `private readonly url = '<route>'`) and the singleton `getXApiInstance(httpClient)`.
- `services/http/index.ts` aggregates everything in `Apis` (singleton `getApiInstance()`), which `ApiProvider` exposes and `useApi()` reads.
- Request types come from `@financy/contracts`. Response types live in `models/` or in the service file itself. When the route needs an id besides the body, the service type extends the contract (`EditCategoryRequest = Body & { categoryId }`).

### Server state (TanStack Query)
- Hooks per resource in `hooks/use<Resource>Api.ts`, with a private `use<Resource>Api()` hook that gets the API from context:
  - `useFetchX`: `useQuery` with `queryKey: ['<resource-plural>']`, returning the data with a fallback (`categories: data?.categories ?? []`) plus the rest of the result.
  - `useCreateX` / `useEditX` / `useDeleteX`: `useMutation`.
- Components call `mutate(data, { onSuccess, onError })`. On success: `toast.success(...)` + `queryClient.invalidateQueries({ queryKey: [...] })` + close the dialog. On error: `console.error` + `toast.error(...)` (sonner).
- Loading: `isPending` → the matching `*-skeleton.tsx` component, built with `<Skeleton>`.

### Forms
- `react-hook-form` + `zodResolver(<schema from @financy/contracts>)` + Base UI `Form` (`@base-ui/react/form`), with an `id` linked to `<Button type='submit' form=...>`.
- Native inputs via `register('field')`. Controlled components (icon and color pickers, built with Base UI `RadioGroup`) via `<Controller>`.
- Errors shown with `<Input.HelperText className='text-danger'>`. Submit button disabled with `isPending` and `LoaderCircle animate-spin`.
- Create and edit dialogs control `open` with `useState` and call `reset()` on close. The edit dialog fills `defaultValues` with the entity.

### Components and styling
- Design system in `src/components`, built on **Base UI** (headless) + **tailwind-variants** (`tv`). Variants are also exported for reuse (`buttonVariants`, `ButtonVariants`), e.g. a `Link` that looks like a button.
- Compound components via a namespace object: `Input.Root/Label/Content/Prefix/Control/Suffix/HelperText`, `Dialog.Root/Trigger/Content/Title/Description/Close`, `Panel.Root/Header/Footer`, `AuthCard.Root/Header/Footer`. Components with several parts use `tv` `slots` (`Input`, `Dialog`, `IconButton`).
- Tailwind v4 configured through CSS (`@theme` in `globals.css`) with the **palette reset** (`--color-*: initial`). Use only the theme tokens (semantic names from the design handoff, one value per theme): `bg`, `surface`, `surface-2`, `hair`, `border`, `text`, `muted`, `placeholder`, `accent`, `accent-text`, `danger`, `overlay`, `skeleton`, `focus-ring`, `tag-<color>-bg/text/icon`; radius `rounded-card/field/button`; `shadow-card/primary`; `font-num`. Never hardcode a color. Layout on a 12-column grid via `grid-cols-app` + `col-span-*`.
- The category color is a token (`'green-base'`, ...) defined in `categoryColors` (`@financy/contracts`) and mapped to classes in `Tag`, `CategoryIcon` and `CategoryColorPicker`. The stored value (`'green-base'`) maps to the `tag-green-*` tokens.
- **Themes**: Lúdica (light) and Sóbria (dark), defined in `globals.css` with `light-dark()`. The root layout reads the `financy-theme` cookie (`src/lib/theme.ts`) and sets `<html data-theme>`; without it the theme follows `prefers-color-scheme` ("Automático").
- Icons: `lucide-react`. Category icons are saved by name and rendered with `DynamicIcon` (`lucide-react/dynamic`), typed with `IconName`.

### Environment
- `src/env/index.ts` validates the variables with Zod at build time (imported by `next.config.ts`). Use `env.NEXT_PUBLIC_API_URL`, never `process.env` directly. New variable → schema + `.env.example` + `env` in `turbo.json` if it affects the build.
- `NEXT_DIST_DIR` allows a separate `distDir` (`.next-e2e`) so the e2e tests don't collide with the regular `next dev`.

## E2E tests (Playwright)

- `*.e2e-spec.ts` specs live **next to the page**, in `src/app/**`.
- Import `test`/`expect` from `@/tests/e2e/fixtures/test`: a `database` fixture per worker and an automatic `cleanDatabase`, which runs `TRUNCATE users ... CASCADE` before each test.
- Safeguards against wiping the wrong database: `tests/e2e/env.ts` requires `POSTGRES_DB === 'financy_e2e'` and `E2E_DATABASE_CLEANUP_ENABLED === 'true'`, and `E2EDatabase` checks the database name in the URL and in the connection.
- `pnpm test:e2e:web` (root) runs `run-e2e.mjs` → `E2ETestOrchestrator`: tears down and starts the dedicated Postgres (`compose.e2e.yaml`, port 5433), applies the API migrations, runs Playwright (which starts the API and `next dev --port 3001` via `webServer`) and cleans up the infrastructure even on failure or SIGINT.
- Serial execution (`workers: 1`) on Chromium. Two device projects chosen by tag: untagged tests run on `desktop`, `@mobile` only on `mobile` (390 × 844, the canvas width), `@any` on both. Don't set `viewport` in a spec.
- Fixtures besides `database`: `theme` (option, `test.use({ theme: 'sobria' })`), `signIn()` (creates the synthetic `testUser` through the API and signs in through the UI) and `createCategory()` (API, after `signIn()`).
- E2E tests describe behavior (what the person does and sees). Layout checks (overflow, clipping, contrast) belong to the `ui-reviewer` capture (`pnpm ui:capture:web`).
- Trace, screenshot and video are kept on failure.
- Prefer accessible selectors (`getByRole`, `getByLabel`) and pt-BR text identical to the UI.

## Checklist: new screen consuming an endpoint

1. Request types in `@financy/contracts` (reuse the API schema).
2. Method in `services/http/<resource>` (interface + impl) and, if the resource is new, register it in `Apis`.
3. Hooks in `hooks/use<Resource>Api.ts`.
4. `page.tsx` (server) + `_components/` (client) + skeleton.
5. Link in `Navigation`, if it is a top-level screen. With `typedRoutes`, the route must exist first.
6. Playwright spec next to the page.
7. `pnpm lint && pnpm check-types`.

## Known issues found during analysis

- **Password**: the schema requires `min(6)` (`createAccountSchema` and `authenticateUserSchema`), but the UI says "mínimo 8 caracteres".
- **Duplicated colors**: the color map is repeated in `Tag`, `CategoryIcon` and `CategoryColorPicker`, and `categoryColors` from contracts isn't used. Also, the schema accepts any `color: z.string()`, when it could be `z.enum(categoryColors)`.
- **`FetchClient.request`** overwrites the `headers` passed in `config` and does `throw new Error(errorData)` with an object (it becomes `[object Object]`).
- **Navigation**: the "Transações" link points to `/`, which is currently the component showcase. The dashboard still uses static data.
- The sign-up form also shows "Campo obrigatório" for an invalid e-mail.
