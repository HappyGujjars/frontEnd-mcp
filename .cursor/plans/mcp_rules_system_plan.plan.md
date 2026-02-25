---
name: MCP Rules System Plan
overview: Detailed plan for designing and implementing all rules files for the MCP server — architecture rules, package policies, naming conventions, and code standards. This is a sub-plan of the MCP Master Planning Document.
todos:
  - id: todo-rules-001
    content: ""
    status: pending
isProject: false
---

# MCP Rules System — Detailed Plan

> **Parent plan:** [mcp_master_planning_document_3d951626.plan.md](mcp_master_planning_document_3d951626.plan.md)
> **Implements:** Week 5 — AI Guardrails (Days 1–5)
> **Authority model:** See Master Plan Sections 3.2 and 3.3

---

## 1. What the Rules System Is

The rules system is the **brain of the MCP's enforcement layer**. It is a set of JSON config files that tell AI agents:

- Where to place files (architecture)
- Which packages are allowed or preferred (package policies)
- How to name things (naming conventions)
- What code patterns are required or forbidden (code standards)

Rules are stored in the `rules/` folder at the MCP server root. They are loaded by the `rulesService` and delivered to AI agents through the `/auto-context` and `/rules` API endpoints.

---

## 2. Things to Keep in Mind Before Writing Rules

### 2.1 Keep rules data-driven, not code-driven

Rules must live in JSON files — not hardcoded in service logic. This means:

- Any developer or AI can read and change rules without touching Node.js code
- Rules files are the single source of truth
- The rulesService is just a loader — it does not contain opinions

### 2.2 Every rule must have a reason

Each rule entry must include a `notes` or `reason` field explaining **why** the rule exists. Rules without reasons get ignored or overridden by developers. Explained rules get respected.

### 2.3 Distinguish blocking rules from advisory rules

Not every rule should stop everything. Use severity levels:


| Severity  | Behavior                                       |
| --------- | ---------------------------------------------- |
| `error`   | Block AI. Explain. Do not proceed until fixed. |
| `warning` | Notify user but continue                       |
| `info`    | Silently note in context for AI awareness      |


### 2.4 Rules must not conflict with each other

Example conflict to avoid:

- `architecture.json` says "all styles go in `src/styles/`"
- `package-policies.json` says "use Tailwind" (which means no CSS files at all)

Before writing rules, verify they are consistent across all rule files.

### 2.5 Conflict mode must be set per package, not globally

Each package category in `package-policies.json` has its own `conflictMode`. Never set a global default that applies to all packages. Reason: some packages need strict enforcement (state management), others need flexibility (animation).

### 2.6 The `ask` mode needs a clear, human-readable message

Every package entry with `conflictMode: "ask"` must also have an `askMessage` field. This is the exact sentence the AI will present to the user. Write it in plain language — not technical jargon.

### 2.7 Unknown packages must never be blocked

If a package is not listed in `package-policies.json`, the AI must follow the user freely. This is the **unknown package rule**. Never add a catch-all "forbidden" rule that blocks unknown packages.

### 2.8 Architecture rules are non-negotiable

`architecture.json` rules are Authority Level 1. The AI must enforce them even if the user explicitly requests otherwise. The AI should explain the rule and place the file correctly anyway.

### 2.9 Rules should be versioned

Each rules file must have a `_meta.version` field. When rules are updated, bump the version. This allows AI agents and the `/auto-context` API to track which rule version was applied.

### 2.10 Rules are framework-agnostic by default

Most rules (naming conventions, code standards, package policies) apply equally to React, Next.js, Vite, and any future frontend framework — because good engineering principles don't change per framework.

**Only the following are framework-specific:**


| What                                        | Why It's Framework-Specific                                                                          |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Folder structure                            | Each framework has its own routing/folder conventions (`pages/` in Next.js vs `src/pages/` in React) |
| Routing library                             | Next.js has built-in routing; React needs react-router                                               |
| Server-side patterns (SSR, SSG, API routes) | Next.js-specific, not relevant to React SPA                                                          |


**Strategy:**

- Core rules (`package-policies`, `naming-conventions`, `code-standards`) → shared across all frameworks → loaded once
- Framework-specific overrides live in `project-types/<type>/rules/architecture.json` only
- When a new framework is added, only one architecture override file needs to be written — all other rules automatically apply

**Benefit:** Adding Next.js support requires only writing one new architecture override, not rewriting the entire rules system.

---

## 3. Rules Files to Create


| File                            | Authority              | Purpose                                              |
| ------------------------------- | ---------------------- | ---------------------------------------------------- |
| `rules/architecture.json`       | Level 1 — Absolute     | Folder structure, file placement, forbidden patterns |
| `rules/package-policies.json`   | Level 2 — Policy-based | Package conflict modes, preferred/forbidden libs     |
| `rules/naming-conventions.json` | Level 2 — Policy-based | File, component, function, variable naming rules     |
| `rules/code-standards.json`     | Level 2 — Policy-based | Code patterns, anti-patterns, required practices     |
| `rules/README.md`               | N/A                    | Human-readable explanation of the rules system       |


---

## 4. Detailed Design for Each Rules File

---

### 4.1 `rules/architecture.json`

**Authority Level:** 1 (Absolute — always enforced)

**Sections to include:**

```
_meta                        — version, authority, description
projectRoot                  — allowed/required top-level folders
src                          — required/optional/forbidden folders inside src/
filePlacementRules           — where each type of file must go, with examples and reasons
componentFolderStructure     — internal structure of each component folder
absoluteForbiddenPatterns    — patterns that can never appear (with bad/good examples)
enforcementBehavior          — onViolation: "block", canBeOverridden: false
```

**CSS file format rule (strict):**

- Plain `.css` files are **forbidden** in all new code — always use `.scss` (Sass)
- Exception: global framework-injected files (e.g. Tailwind's entry `globals.css`) are allowed in `src/styles/` only
- Component-scoped styles must use `.module.scss`, not `.module.css`

**Styling priority order:**

```
1. Tailwind CSS       — always first priority (ask user if not installed)
2. Sass (.scss)       — if user says NO to Tailwind
3. CSS Modules (.css) — FORBIDDEN (use .module.scss instead)
4. styled-components  — only if already in project (adaptive)
5. emotion            — only if already in project (adaptive)
```

**Tailwind version check rule:**

Before generating any Tailwind code, AI must check `package.json` for the installed Tailwind version:

- Tailwind v2.x → use old config syntax (`purge`, `mode: 'jit'`)
- Tailwind v3.x → use `content` array in config
- Tailwind v4.x → use new CSS-first config (`@import "tailwindcss"`)

**Key placement rules to define:**


| File Type         | Must Go In                | Example                                        |
| ----------------- | ------------------------- | ---------------------------------------------- |
| React Component   | `src/components/<Name>/`  | `src/components/UserCard/UserCard.tsx`         |
| Page Component    | `src/pages/<Name>/`       | `src/pages/Dashboard/Dashboard.page.tsx`       |
| Custom Hook       | `src/hooks/`              | `src/hooks/useAuth.ts`                         |
| API / Service     | `src/services/`           | `src/services/featureApi.ts`                   |
| Redux Store slice | `src/store/`              | `src/store/authSlice.ts`                       |
| Utility           | `src/utils/`              | `src/utils/formatDate.ts`                      |
| Types             | `src/types/`              | `src/types/user.types.ts`                      |
| Constants         | `src/constants/`          | `src/constants/routes.constants.ts`            |
| Global Styles     | `src/styles/`             | `src/styles/globals.scss`                      |
| Component Style   | Same folder as component  | `src/components/UserCard/UserCard.module.scss` |
| Assets            | `src/assets/<type>/`      | `src/assets/icons/logo.svg`                    |
| API URLs          | `src/services/apiUrls.ts` | Single centralized file for all endpoints      |


**Absolute forbidden patterns:**

- Components placed directly in `src/` root
- API/fetch calls inline inside a component
- Hardcoded URL strings in components (use `apiUrls.ts`)
- Plain `.css` files in new code (use `.scss` or `.module.scss`)
- Business logic inside JSX/UI layer
- Multiple components exported from a single file
- Using `axios` for SSE streams (use native `fetch` / `EventSource`)

---

### 4.2 `rules/package-policies.json`

**Authority Level:** 2 (Policy-based — only for listed packages)

**Sections to include:**

```
_meta                        — version, authority, description, conflictModes explanation
categories                   — one entry per package category
unknownPackageRule           — explicit statement that unknown packages = follow user freely
```

**Package categories to cover:**


| Category             | Preferred                         | Conflict Mode | Notes                                                |
| -------------------- | --------------------------------- | ------------- | ---------------------------------------------------- |
| `css`                | tailwindcss                       | `ask`         | Always check Tailwind version in package.json        |
| `stateManagement`    | @reduxjs/toolkit                  | `strict`      | RTK Query requires Redux — no Zustand+Redux mix      |
| `httpClient`         | axios (REST) / native fetch (SSE) | `strict`      | axios for REST, fetch/EventSource for SSE only       |
| `formManagement`     | formik (useFormik hook)           | `warn`        | react-hook-form is acceptable alternative            |
| `validation`         | zod                               | `warn`        | yup is acceptable (pairs well with Formik)           |
| `routing`            | react-router-dom                  | `adaptive`    | TanStack Router also acceptable                      |
| `dataFetching`       | RTK Query (via @reduxjs/toolkit)  | `strict`      | Built into Redux Toolkit, no separate lib needed     |
| `uiComponentLibrary` | custom                            | `adaptive`    | No strict preference                                 |
| `icons`              | lucide-react                      | `warn`        | Lightweight, tree-shakeable                          |
| `animation`          | framer-motion                     | `adaptive`    | Follow project                                       |
| `dateHandling`       | date-fns                          | `warn`        | moment.js forbidden (deprecated + 300KB + mutable)   |
| `notifications`      | sonner                            | `ask`         | If user says no, follow project's existing toast lib |
| `charts`             | recharts                          | `adaptive`    | Follow project                                       |
| `testing`            | vitest + RTL                      | `adaptive`    | Follow project's existing setup                      |
| `linting`            | eslint + prettier                 | `warn`        | tslint is forbidden (deprecated)                     |
| `packageManager`     | npm                               | `adaptive`    | Never mix package managers                           |


**State management rule detail (important):**

RTK Query is built inside Redux Toolkit — it cannot run without Redux. Using both Zustand AND Redux = two separate state systems = anti-pattern.

```
Path A (standard): Redux Toolkit → RTK Query (API) + Redux slices (client state)
Path B (alternative): Zustand → must also use @tanstack/react-query (NOT RTK Query)
```

If user wants Zustand, AI must ask:

> "You are using RTK Query which requires Redux. Switching to Zustand also means replacing RTK Query with React Query. Should I help with this transition?"

**HTTP client split rule:**


| Use Case       | Required                               | Mode     |
| -------------- | -------------------------------------- | -------- |
| REST API calls | `axios` (via axiosBaseQuery or direct) | `strict` |
| SSE streams    | Native `fetch` / `EventSource`         | `strict` |
| WebSocket      | Native `WebSocket`                     | `strict` |


Axios does not support SSE streaming (buffers the full response). Never use axios for SSE.

**Notifications `ask` mode flow:**

```
Project has react-toastify
        ↓
AI asks: "Your project uses react-toastify. MCP standard is Sonner.
          Should I use Sonner instead? (yes / no)"
        ↓ YES              ↓ NO
  Use sonner       Keep using react-toastify
```

**Why moment.js is forbidden:**


| Problem            | Detail                         |
| ------------------ | ------------------------------ |
| Deprecated         | Officially deprecated in 2020  |
| Bundle size        | ~300KB vs date-fns 2–10KB      |
| Not tree-shakeable | Imports entire library         |
| Mutable API        | Causes subtle React state bugs |
| No TS-first design | Types added as afterthought    |


**Each category entry must have:**

- `preferred` — the MCP-standard package
- `conflictMode` — one of: strict / warn / adaptive / ask
- `alternatives` — other acceptable packages (not forbidden)
- `forbidden` — packages that must never be used (with `blockMessage`)
- `askMessage` — required if conflictMode is "ask"
- `notes` — why this choice was made

---

### 4.3 `rules/naming-conventions.json`

**Authority Level:** 2 (Policy-based)

**Sections to include:**

```
_meta
files                        — file naming rules by type
components                   — React component naming standards
functions                    — function / hook naming patterns
variables                    — variable naming rules
types                        — TypeScript type/interface naming
constants                    — constants and enum naming
css                          — CSS class naming if using modules
```

**Key naming rules:**


| What                  | Rule                         | Example                 |
| --------------------- | ---------------------------- | ----------------------- |
| React Component file  | PascalCase                   | `UserCard.tsx`          |
| Page file             | PascalCase + `.page`         | `Dashboard.page.tsx`    |
| Hook file             | camelCase + `use` prefix     | `useAuth.ts`            |
| Service file          | camelCase + `Service` suffix | `userService.ts`        |
| Store file            | camelCase + `use` + `Store`  | `useAuthStore.ts`       |
| Types file            | camelCase + `.types`         | `user.types.ts`         |
| Constants file        | camelCase + `.constants`     | `routes.constants.ts`   |
| Component function    | PascalCase                   | `function UserCard()`   |
| Hook function         | camelCase `use` prefix       | `function useAuth()`    |
| Regular function      | camelCase                    | `function formatDate()` |
| TypeScript interface  | PascalCase + `I` prefix      | `IUser`                 |
| TypeScript type alias | PascalCase + `T` prefix      | `TUserRole`             |
| Enum                  | PascalCase                   | `UserRole`              |
| Constant value        | UPPER_SNAKE_CASE             | `MAX_RETRY_COUNT`       |
| CSS module class      | camelCase                    | `.cardWrapper`          |


---

### 4.4 `rules/code-standards.json`

**Authority Level:** 2 (Policy-based)

**Sections to include:**

```
_meta
typescript                   — TS strictness rules
components                   — React component code standards
imports                      — Import ordering and grouping rules
errorHandling                — try/catch, error boundary patterns
comments                     — When to comment and how
dataFetching                 — How to fetch data (service layer only)
forbiddenPatterns            — Anti-patterns that must never appear
```

**TypeScript strict mode — Authority Level 1 (absolute enforcement):**

`tsconfig.json` must always have `strict: true`. This is non-negotiable.

```json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

**Forbidden TypeScript patterns (all `error` severity):**

- `any` type — use `unknown` if type is truly unknown
- `// @ts-ignore` — fix the type error properly
- `// @ts-expect-error` — forbidden except in test files with explanation comment
- `as unknown as X` double-cast — indicates a type design problem

**Key code standards:**


| Category   | Rule                                                      |
| ---------- | --------------------------------------------------------- |
| TypeScript | No `any`. No `@ts-ignore`. strict: true always.           |
| TypeScript | All function args must be typed                           |
| TypeScript | All API responses must have an interface/type             |
| Component  | Prefer function components over class components          |
| Component  | Extract any logic >10 lines into a custom hook            |
| Component  | Props must always have a defined interface/type           |
| Imports    | External libs first, then internal modules, then relative |
| Data       | Never call fetch/axios directly in a component            |
| Data       | All API calls go through `src/services/` RTK slices       |
| Data       | All API URLs defined in `src/services/apiUrls.ts` only    |
| Error      | Async functions must have try/catch or .catch()           |
| Error      | Never silence errors with empty catch blocks              |
| Comments   | No commented-out code in committed files                  |
| Comments   | Use JSDoc for exported functions                          |
| Patterns   | No magic numbers or strings — use constants               |
| Patterns   | No `console.log` in production code                       |
| Patterns   | Prefer early returns over deeply nested conditionals      |


---

### 4.5 `rules/README.md`

Human-readable explanation covering:

- What the rules system is
- The two authority levels
- The 4 conflict modes with examples
- Unknown package rule
- How to add a new rule
- How to add a new package category
- How AI agents consume these rules

---

## 5. Rule Loading Order (for rulesService)

When `rulesService` loads rules, it follows this merge order:

```
1. Core rules (rules/*.json)               — Global defaults
2. Framework adapter rules                  — project-types/<type>/rules/*.json (Week 4)
3. Project-level overrides                  — .mcp/overrides.json (Week 6)

Lower numbers = lower priority. Higher numbers win.
```

**Exception:** Architecture rules (Level 1) **cannot be overridden** at any level.

---

## 6. How AI Agents Consume Rules

Rules are served via:

- `GET /auto-context` — includes a summary of active rules and any detected conflicts
- `GET /rules` — returns the full rules payload for deep inspection

The AI reads the `conflicts` array in the context response and acts accordingly:

- `conflictMode: strict` → block + explain
- `conflictMode: warn` → proceed + notify user
- `conflictMode: adaptive` → use project's existing package silently
- `conflictMode: ask` + `askRequired: true` → pause, ask user, then act on answer

---

## 7. MCP Code Templates (Week 3)

The MCP provides standard code templates for all service-layer files. These live in `templates/services/` and are delivered via `GET /templates`.

### Template 1 — `axiosBaseQuery.ts`

Standard RTK Query base query using axios. Required pattern for all REST API calls.

**What it does:**

- Sets `axios.defaults.baseURL` from `appConfig.baseUrl`
- Request interceptor: injects `Authorization` token from `localStorage`
- Response interceptor: handles 401 globally (clear storage, redirect to login)
- Wraps axios for RTK Query compatibility with structured error output

**Key TypeScript rules enforced:**

- No `any` — uses `unknown` and properly typed generics
- Catch block uses typed `AxiosError<ApiResponse>` (not `any`)
- Uses `??` (nullish coalescing) not `||` for safer fallbacks

**Template variables:** `{{PATHS_IMPORT}}`, `{{APP_CONFIG_IMPORT}}`

---

### Template 2 — `sseHandler.ts`

Standard SSE stream handler using **native `fetch`** (never axios). Required pattern for all SSE endpoints.

**What it does:**

- Builds full URL from `appConfig.baseUrl` + endpoint
- Creates `AbortController` — auto-aborts when RTK cache entry is removed (component unmount)
- Reads stream with `ReadableStream` + `TextDecoder` + line buffer pattern
- Accepts a `processData` callback — returns `true` to stop the stream early

**Types defined in template:**

- `SSELifecycle` — typed lifecycle object from RTK `onCacheEntryAdded`
- `ProcessDataFn` — typed callback: `(data, updateCachedData) => boolean`

**Template variables:** `{{APP_CONFIG_IMPORT}}`

---

### Template 3 — `featureApi.ts` (RTK API Slice)

Standard `createApi` slice. Every API service file must follow this pattern.

**Rules enforced:**

- Always use `axiosBaseQuery()` — never `fetchBaseQuery`
- Always define `tagTypes` for cache invalidation
- Regular queries: `keepUnusedDataFor: Infinity`
- SSE queries: `keepUnusedDataFor: 0` + `queryFn: () => ({ data: {} })` + `onCacheEntryAdded` + `handleSSE`
- Mutations: no `keepUnusedDataFor`, always use `invalidatesTags`
- `transformResponse` must always have a typed return
- All export hooks listed at bottom of file

**Template variables:** `{{FEATURE_NAME}}`, `{{FEATURE_TAG}}`, `{{API_URLS_KEY}}`, `{{TYPE_IMPORTS}}`

---

### Template 4 — `apiUrls.ts`

Centralized registry for all API endpoint URLs. One file for the entire project.

**Rules enforced:**

- All URLs are relative paths (no `http://` prefix)
- Grouped by service/feature as nested objects
- Top-level object always named `API_URLS`
- All keys are `UPPER_SNAKE_CASE`
- File must use `as const` for readonly + TypeScript autocomplete
- Every service/slice must import from this file — no hardcoded URLs elsewhere

---

## 8. Implementation Order (Week 5 breakdown)


| Day   | Task                                                                                      |
| ----- | ----------------------------------------------------------------------------------------- |
| Day 1 | Create `rules/` folder, write `rules/README.md`                                           |
| Day 2 | Write `rules/architecture.json` (Level 1 — CSS/Sass rules, file placement)                |
| Day 3 | Write `rules/package-policies.json` (Level 2 — all conflict modes, RTK/Formik/Sonner/Zod) |
| Day 4 | Write `rules/naming-conventions.json` and `rules/code-standards.json` (with TS strict)    |
| Day 5 | Build `rulesService`, expose `/rules` endpoint, add templates to `templates/services/`    |


---

## 9. Acceptance Criteria

- All 4 rule files created and valid JSON
- `rules/README.md` explains the system clearly
- `rulesService` loads all files without errors
- `GET /rules` returns all loaded rules
- `GET /auto-context` includes `conflicts` array for any violations
- Architecture violations → `severity: "error"` (blocking)
- CSS violations → plain `.css` blocked, `.scss` enforced
- State management → Redux Toolkit enforced (strict)
- HTTP client → axios for REST (strict), fetch for SSE (strict)
- Form management → Formik (useFormik) preferred (warn)
- Notifications → Sonner (ask mode)
- TypeScript strict → `tsconfig.json` enforced (Level 1)
- Package conflicts include correct `conflictMode` per category
- Unknown packages → no output in context (silent pass-through)
- All rules files have `_meta.version`
- All 4 service templates available in `templates/services/`
t

