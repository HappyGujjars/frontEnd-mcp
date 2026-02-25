---
name: MCP Master Planning Document
overview: Merge AI_MCP_MASTER_PLAN.md and AGENT_SYSTEM_PROMPT.md into a single comprehensive planning document that captures vision, implementation status, roadmap, agent behavior, and all remaining work—without deleting the original files.
todos:
  - id: todo-1771912144044-94szqyztg
    content: ""
    status: pending
isProject: false
---

# MCP Platform — Unified Master Planning Document

This plan merges `[.antigravity/AI_MCP_MASTER_PLAN.md](.antigravity/AI_MCP_MASTER_PLAN.md)` and `[.antigravity/AGENT_SYSTEM_PROMPT.md](.antigravity/AGENT_SYSTEM_PROMPT.md)` into one consolidated document.

---

## 1. Vision and Purpose

**What you are building:** A **Local MCP (Model Context Provider) Server** in Node.js that acts as a **central AI engineering brain**.

**Core vision:** AI must behave like a **pre-trained senior frontend engineer** who already understands company architecture, folder structure, design system, and coding standards—without repeated prompting.

**Success condition:** AI agents automatically follow engineering standards across projects. Consistency is mandatory.

**Target consumers:**

- Antigravity IDE
- Cursor
- Future AI agents
- Local automation tools / CLI systems

---

## 2. What the MCP Provides

The MCP server delivers:

- Architectural rules
- Development standards
- Component / form / hook templates
- Validation logic
- Structured AI context (JSON)

**Target architecture flow:**

```mermaid
flowchart TD
    AITools[AI Tools]
    MCPServer[Local MCP Server]
    RulesTemplates[Rules + Templates + Context]
    CodeGen[Consistent Code Generation]
    AITools --> MCPServer
    MCPServer --> RulesTemplates
    RulesTemplates --> CodeGen
```



---

## 3. Core Design Principles

### 3.1 Framework Scope & System Design (React-first)

**Current scope (now):** This MCP is built **for React JS projects only**. All templates, rules, and “project intelligence” should assume a React codebase.

**Future scope (later):** Add Vite/Next/etc as **new framework adapters** with minimal core changes.

**Best-practice system design goal:** Keep the **core MCP platform framework-agnostic**, and put React specifics behind an adapter boundary.

**Core vs adapter split**

- **Core (framework-agnostic)**
  - Owns: HTTP server, context schema, loading pipeline, config, logging, validation framework.
  - Must not hardcode React/Vite/Next assumptions.
- **React adapter (framework-specific)**
  - Lives under `project-types/react/` (first implementation).
  - Owns: React-specific templates, React rules/overrides, React prompt extensions, React-only validations.

**Minimal-change rule for adding new frontend technologies**

When adding a new technology later (Vite React, Next.js, etc.), changes should be limited to:

- adding a new adapter folder under `project-types/<type>/`
- registering it (config/registry)
- adding detection logic in a small resolver (Week 4)

The core server, context schema, and APIs should remain stable.


| Principle          | Description                                       |
| ------------------ | ------------------------------------------------- |
| IDE agnostic       | Works with Cursor, Antigravity, and future agents |
| Structured context | JSON-based, minimal payload                       |
| Pull-based APIs    | Context delivered on demand                       |
| Version-ready      | Architecture supports versioning later            |
| Project overrides  | Allow per-project customization                   |
| Knowledge only     | MCP stores knowledge, not business logic          |


---

### 3.2 MCP Authority Levels

The MCP enforces rules at two distinct levels. Every AI agent reading this plan must respect this hierarchy:

#### Level 1 — Absolute Authority (always enforced, no exceptions)

Applies to:

- **Folder structure** — files must always go in MCP-defined locations
- **Architecture patterns** — component organization, service layers, naming conventions

Even if the user explicitly says "put it anywhere" or "do it your own way", the AI must still place files and structure code according to MCP architecture rules. This is non-negotiable.

#### Level 2 — Policy-Based Authority (enforced only if defined in MCP)

Applies to:

- **Packages and libraries** — only enforced if the package is listed in `rules/package-policies.json`
- **If a package or tool is NOT listed in MCP policies → follow the user freely, no interference**

**Decision tree for any AI action:**

```
User requests something
        ↓
Does it affect folder structure or architecture?
        ↓ YES                        ↓ NO
 Always follow MCP          Is the package in MCP policies?
 (no exceptions)                 ↓ YES           ↓ NO
                          Apply conflict    Follow user
                          mode rules        freely
```

---

### 3.3 Package Conflict Resolution Modes

When the MCP detects a conflict between a project's installed package and the MCP-defined preferred package, the AI must apply the configured `conflictMode` for that package category.

There are **4 conflict modes**:


| Mode       | AI Behavior                                                                 | User Input Required |
| ---------- | --------------------------------------------------------------------------- | ------------------- |
| `strict`   | Refuses to use the non-standard package. Blocks and explains why.           | No                  |
| `warn`     | Uses the MCP-preferred package for new code. Notifies user of the conflict. | No                  |
| `adaptive` | Detects what is already in the project and follows it without comment.      | No                  |
| `ask`      | Pauses and asks the user before proceeding. Acts based on user's answer.    | Yes                 |


#### `ask` mode behavior (detailed)

When `conflictMode` is `ask`:

1. AI detects a conflict between project package and MCP standard
2. AI **pauses** before generating any code involving that package
3. AI presents a clear question to the user (using the `askMessage` from policy config)
4. If user says **yes** → use the MCP-preferred package
5. If user says **no** or ignores → use the project's existing package (or skip entirely)

Example `ask` interaction:

```
AI: "Your project uses Sass, but the MCP standard is Tailwind.
     Should I use Tailwind for this component? (yes/no)"

User: "no"  →  AI uses Sass
User: "yes" →  AI uses Tailwind
```

#### Each package category has its own `conflictMode`

Defined in `rules/package-policies.json`:

```json
{
  "css": {
    "preferred": "tailwindcss",
    "conflictMode": "ask",
    "askMessage": "Your project uses a different CSS approach. Should I use Tailwind instead?"
  },
  "state": {
    "preferred": "zustand",
    "conflictMode": "strict"
  },
  "http": {
    "preferred": "axios",
    "conflictMode": "warn"
  }
}
```

#### Unknown packages rule

If a package or tool is **not listed** in `rules/package-policies.json`:

- The AI must **not interfere**
- The AI must **follow the user's choice freely**
- No warning, no question, no conflict — just execute

This keeps the MCP opinionated only where it matters.

---

## 4. 6-Week Roadmap — What to Implement


| Week       | Goal                 | Deliverables                                                                       | Status     |
| ---------- | -------------------- | ---------------------------------------------------------------------------------- | ---------- |
| **Week 1** | MCP foundation       | Node MCP server, rules system, context endpoint, folder architecture               | ✅ Done     |
| **Week 2** | Auto AI integration  | Context injector, workspace awareness, `.mcp/context.json`, auto refresh           | ✅ Done     |
| **Week 3** | Template engine      | Component/form/hook templates, template API                                        | ✅ Done     |
| **Week 4** | Project intelligence | `package.json` reader, framework detection, dynamic context switching              | ✅ Done     |
| **Week 5** | AI guardrails        | Validation engine, forbidden packages, folder validation, architecture enforcement | **ACTIVE** |
| **Week 6** | Platform mode        | Versioned context, override system, logging, optimization, documentation           | Pending    |


---

## 4.1 Detailed Week & Day To-Dos

### Week 1 — MCP Foundation (Local MCP Server)

#### Day 1 — Base server running (current day)

- Create `local-mcp/` folder and initialize `package.json` (`npm init -y`)
- Install base dependencies (`express`, `cors`)
- Create `server.js` with an Express app
- Add `GET /health` route returning `"MCP Running"`
- Configure server to listen on port `4000`
- Run `node server.js` and verify `http://localhost:4000/health`
- Document commands and basic run instructions in a short README section

#### Day 2 — Folder architecture definition

- Create base folders: `rules/`, `templates/`, `prompts/`, `project-types/`
- Create `core/`, `routes/`, `services/`, `config/` directories for future structure
- Update `server.js` (or entry) to be ready to delegate to `core/` later
- Add placeholder `.md` or `.json` files in each functional folder explaining its purpose
- Document final target structure in README

#### Day 3 — Architecture rules & package policies

- Define initial `rules/architecture.json` (or similar) describing allowed folder structure
- Define `rules/package-policies.json` for allowed/disallowed dependencies
- Add a simple in-memory loader in `services/rulesService` to read these JSON files
- Expose a minimal internal API (no public route yet) for fetching rules from services
- Add brief docs describing how these rules will be used in later weeks

#### Day 4 — System prompt & MCP principles

- Store canonical system prompt under `prompts/AGENT_SYSTEM_PROMPT.md`
- Ensure system prompt references the master plan as source of truth
- Extract key MCP design principles into structured config under `config/`
- Add a small internal helper to load prompts (for future API use)
- Update docs to explain how agents should consume this prompt

#### Day 5 — Auto-context endpoint (internal MVP)

- Design the minimal JSON shape for context payload (project info, rules, prompt refs, etc.)
- Implement `GET /auto-context` route returning static but well-structured JSON
- Wire `rulesService` and prompt loader into this route (no project detection yet)
- Verify response is minimal and IDE-agnostic
- Output format matches identical requirements for IDE ingestion
- **Extra Improvements Done:**
  - Added `nodemon` for auto-restart during dev.
  - Implemented `eslint` and `prettier` for the MCP codebase.
  - Added startup validation checks for required directories.
  - Created a `.http` file for quickly testing endpoints.

---

### Week 2 — Automatic AI Integration

#### Day 1 — `.mcp/context.json` contract

- Define canonical schema for `.mcp/context.json` (fields and types)
- Document how Cursor / tools will read this file
- Create an example `.mcp/context.json` for a sample project
- Ensure schema is consistent with `GET /auto-context` output

#### Day 2 — Workspace awareness (file-based)

- Decide how MCP is pointed at a workspace root (env var, config, CLI arg)
- Implement module to read basic project metadata from a given path
- Connect this metadata into the context generation logic (still simple)

#### Day 3 — Context generation pipeline

- Implement pipeline: workspace path → context object
- Reuse Week 1 rules/prompt loaders inside this pipeline
- Keep the pipeline extensible for project intelligence (Week 4)

#### Day 4 — Auto setup script

- Create CLI script (e.g. `bin/generate-context`) that writes `.mcp/context.json`
- Accept arguments for project path and output path
- Add npm script shortcuts in `package.json`

#### Day 5 — Multi-project testing

- Test with at least 2–3 dummy project layouts (e.g. Next.js, Vite React)
- Confirm `.mcp/context.json` is valid and minimal for all cases
- Capture known limitations and TODOs for future weeks

---

### Week 3 — Template Engine

#### Day 1 — Template model & storage

- Define schema for templates (id, type, **framework/projectType**, inputs, output, metadata)
- Choose file formats: `.json` plus optional `.md` or template files
- Create base folders inside `templates/` for components, forms, hooks (React-only initially, but shaped for multi-framework later)

#### Day 2 — Template loader service

- Implement `templatesService` that can list and fetch templates by type/id
- Add lightweight validation for template metadata
- Add simple tests or runtime checks

#### Day 3 — Template API endpoints

- Implement `GET /templates` (list with filters)
- Implement `GET /templates/:id` (fetch single template definition)
- Ensure responses are agent-friendly and IDE-agnostic

#### Day 4 — Service-Layer Templates (4 required)

The MCP must provide these 4 standard code templates in `templates/services/`, delivered via `GET /templates`:

##### Template 1 — `axiosBaseQuery.ts`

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

##### Template 2 — `sseHandler.ts`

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

##### Template 3 — `featureApi.ts` (RTK API Slice)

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

##### Template 4 — `apiUrls.ts`

Centralized registry for all API endpoint URLs. One file for the entire project.

**Rules enforced:**

- All URLs are relative paths (no `http://` prefix)
- Grouped by service/feature as nested objects
- Top-level object always named `API_URLS`
- All keys are `UPPER_SNAKE_CASE`
- File must use `as const` for readonly + TypeScript autocomplete
- Every service/slice must import from this file — no hardcoded URLs elsewhere

#### Day 5 — Integration with context

- Extend `GET /auto-context` to include template metadata (lightweight)
- Ensure Cursor / Antigravity can discover templates via context or endpoints
- Update docs showing how agents should consume templates

---

### Week 4 — Project Intelligence

#### Day 1 — `package.json` reader

- Implement service to read `package.json` from workspace path
- Extract key fields: name, scripts, dependencies, devDependencies
- Handle missing or malformed files gracefully

#### Day 2 — Framework detection logic

- Implement an extensible **Strategy/Registry Pattern** using isolated detectors in `services/detectors/`.
- **React detection implemented first**, mapped via a weighted scale with a safe fallback to `unknown`.
- `projectType` enum created: `react`, `unknown` (easily extendable without codebase modification).
- Store detection result in a structured context field designed for future expansion.

#### Day 3 — Dynamic context switching

- Adjust context pipeline to branch behavior based on `projectType`
- Decide which rules/templates/prompts apply per project type (start with React adapter only)
- Keep design extensible for more frameworks

#### Day 4 — Per-project overrides

- Design override mechanism (e.g. `project-types/<type>/...` configs)
- Implement lookup order: project-specific → framework-specific → global defaults
- Document how to add new project types

#### Day 5 — End-to-end verification

- Run full context generation for different project types
- Confirm correct rules/templates/prompts are selected
- Capture gaps and future improvements

---

### Week 5 — AI Guardrails (Rules System)

> **What the rules system is:** The brain of the MCP's enforcement layer — a set of JSON config files that tell AI agents where to place files, which packages are preferred, how to name things, and what code patterns are required or forbidden. Stored in `rules/`, loaded by `rulesService`, delivered via `/auto-context` and `/rules`.

#### Rules Design Principles (apply before writing any rule)


| Principle                             | Detail                                                                              |
| ------------------------------------- | ----------------------------------------------------------------------------------- |
| Data-driven                           | Rules live in JSON only — `rulesService` is a loader, not an opinion-holder         |
| Every rule has a reason               | Each entry must include a `notes` or `reason` field — unexplained rules get ignored |
| Severity levels                       | `error` (block), `warning` (notify + continue), `info` (silent context note)        |
| No cross-file conflicts               | Verify rules are consistent across all rule files before writing them               |
| Per-package conflict modes            | Each package category sets its own `conflictMode` — never a global default          |
| `ask` mode requires `askMessage`      | Write it in plain language, not technical jargon                                    |
| Unknown packages = no interference    | Never add a catch-all "forbidden" rule for unlisted packages                        |
| Architecture rules are non-negotiable | Level 1 rules are enforced even if user explicitly requests otherwise               |
| Rules must be versioned               | Every rules file needs `_meta.version` — bump it on every update                    |
| Framework-agnostic by default         | Only folder structure + routing lib + SSR patterns are framework-specific           |


**Framework-specific vs shared rules:**

- **Shared (loaded once):** `package-policies.json`, `naming-conventions.json`, `code-standards.json`
- **Framework-specific:** `project-types/<type>/rules/architecture.json` only
- Adding Next.js support = write one new architecture override, all other rules auto-apply

---

#### Rules Files to Create


| File                            | Authority              | Purpose                                              |
| ------------------------------- | ---------------------- | ---------------------------------------------------- |
| `rules/architecture.json`       | Level 1 — Absolute     | Folder structure, file placement, forbidden patterns |
| `rules/package-policies.json`   | Level 2 — Policy-based | Package conflict modes, preferred/forbidden libs     |
| `rules/naming-conventions.json` | Level 2 — Policy-based | File, component, function, variable naming rules     |
| `rules/code-standards.json`     | Level 2 — Policy-based | Code patterns, anti-patterns, required practices     |
| `rules/README.md`               | N/A                    | Human-readable explanation of the rules system       |


---

#### Day 1 — Create `rules/` folder + `rules/README.md`

- Create `rules/` folder
- Write `rules/README.md` explaining: what the rules system is, the two authority levels, the 4 conflict modes with examples, unknown package rule, how to add a new rule or package category, how AI agents consume rules
- Design a pluggable validation engine interface
- Implement minimal runner that executes validation rules on context
- Define two execution scopes: **architecture validation** (always runs) and **package validation** (policy-based)

---

#### Day 2 — `rules/architecture.json` (Authority Level 1 — Absolute)

Sections to include:

```
_meta                        — version, authority, description
projectRoot                  — allowed/required top-level folders
src                          — required/optional/forbidden folders inside src/
filePlacementRules           — where each type of file must go, with examples and reasons
componentFolderStructure     — internal structure of each component folder
absoluteForbiddenPatterns    — patterns that can never appear (bad/good examples)
enforcementBehavior          — onViolation: "block", canBeOverridden: false
```

**CSS file format rule (strict):**

- Plain `.css` files are **forbidden** in all new code — always use `.scss` (Sass)
- Exception: global framework-injected files (e.g. Tailwind's `globals.css`) allowed in `src/styles/` only
- Component-scoped styles must use `.module.scss`, not `.module.css`

**Styling priority order:**

```
1. Tailwind CSS       — always first (ask user if not installed)
2. Sass (.scss)       — if user says NO to Tailwind
3. CSS Modules (.css) — FORBIDDEN (use .module.scss instead)
4. styled-components  — only if already in project (adaptive)
5. emotion            — only if already in project (adaptive)
```

**Tailwind version check rule:** Before generating Tailwind code, AI must check `package.json`:

- v2.x → old config syntax (`purge`, `mode: 'jit'`)
- v3.x → `content` array in config
- v4.x → CSS-first config (`@import "tailwindcss"`)

**File placement rules:**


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

Also: implement rules that verify folder structure against `architecture.json` — emit blocking errors (not warnings) for violations.

---

#### Day 3 — `rules/package-policies.json` (Authority Level 2 — Policy-based)

Sections to include:

```
_meta                        — version, authority, description, conflictModes explanation
categories                   — one entry per package category
unknownPackageRule           — explicit statement: unknown packages = follow user freely
```

**Each category entry must have:** `preferred`, `conflictMode`, `alternatives`, `forbidden` (with `blockMessage`), `askMessage` (if ask mode), `notes`.

**Package categories:**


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


**State management rule (important):** RTK Query cannot run without Redux. Zustand + Redux = two state systems = anti-pattern.

```
Path A (standard): Redux Toolkit → RTK Query (API) + Redux slices (client state)
Path B (alternative): Zustand → must also use @tanstack/react-query (NOT RTK Query)
```

If user wants Zustand, AI must ask: *"You are using RTK Query which requires Redux. Switching to Zustand also means replacing RTK Query with React Query. Should I help with this transition?"*

**HTTP client split rule:**


| Use Case       | Required                       | Mode     |
| -------------- | ------------------------------ | -------- |
| REST API calls | `axios`                        | `strict` |
| SSE streams    | Native `fetch` / `EventSource` | `strict` |
| WebSocket      | Native `WebSocket`             | `strict` |


Axios buffers the full response — never use for SSE.

**Why moment.js is forbidden:**


| Problem            | Detail                         |
| ------------------ | ------------------------------ |
| Deprecated         | Officially deprecated in 2020  |
| Bundle size        | ~300KB vs date-fns 2–10KB      |
| Not tree-shakeable | Imports entire library         |
| Mutable API        | Causes subtle React state bugs |
| No TS-first design | Types added as afterthought    |


**Notifications `ask` mode flow:**

```
Project has react-toastify
        ↓
AI asks: "Your project uses react-toastify. MCP standard is Sonner.
          Should I use Sonner instead? (yes / no)"
        ↓ YES              ↓ NO
  Use sonner       Keep using react-toastify
```

Also: implement the `conflictResolver` service with all 4 modes. Implement **unknown package rule**: if a package is not in `package-policies.json`, AI skips all checks and follows user freely.

---

#### Day 4 — `rules/naming-conventions.json` + `rules/code-standards.json`

`**naming-conventions.json` (Authority Level 2)

Sections: `_meta`, `files`, `components`, `functions`, `variables`, `types`, `constants`, `css`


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


`**code-standards.json` (Authority Level 2)

Sections: `_meta`, `typescript`, `components`, `imports`, `errorHandling`, `comments`, `dataFetching`, `forbiddenPatterns`

**TypeScript strict mode (Authority Level 1 — absolute):** `tsconfig.json` must always have `strict: true`.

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
- `// @ts-expect-error` — forbidden except in test files with explanation
- `as unknown as X` double-cast — indicates a type design problem

**Key code standards:**


| Category   | Rule                                                      |
| ---------- | --------------------------------------------------------- |
| TypeScript | No `any`. No `@ts-ignore`. `strict: true` always.         |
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

#### Day 5 — `rulesService`, `/rules` endpoint + conflict output in context

- Build `rulesService` that loads all 4 rules files following merge order:

```
1. Core rules (rules/*.json)               — Global defaults
2. Framework adapter rules                  — project-types/<type>/rules/*.json (Week 4)
3. Project-level overrides                  — .mcp/overrides.json (Week 6)

Lower numbers = lower priority. Higher numbers win.
```

> **Exception:** Architecture rules (Level 1) **cannot be overridden** at any level.

- Expose `GET /rules` — returns the full rules payload for deep inspection
- Extend `GET /auto-context` to include a `conflicts` array in the response:
  - Each conflict entry: `category`, `detected`, `preferred`, `conflictMode`, `askMessage` (if ask mode)
  - For `ask` mode entries: include `askRequired: true` so AI knows to pause and ask before generating code
- Document the authority level hierarchy in agent-readable format inside context
- Add worked examples showing each conflict mode in action
- Add example showing unknown package flow (silent pass-through)
- Add all 4 service templates to `templates/services/`

**How AI agents consume rules:**

- `GET /auto-context` — includes active rules summary + any detected conflicts
- `GET /rules` — returns full rules payload for deep inspection
- AI reads the `conflicts` array and acts:
  - `conflictMode: strict` → block + explain
  - `conflictMode: warn` → proceed + notify user
  - `conflictMode: adaptive` → use project's existing package silently
  - `conflictMode: ask` + `askRequired: true` → pause, ask user, then act on answer

**Week 5 Acceptance Criteria:**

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

---

### Week 6 — Platform Mode

#### Day 1 — Versioned context

- Add `version` field to all public API responses
- Design versioning strategy for context schema and rules

#### Day 2 — Override system

- **Already done (Week 4):** Per-project overrides via `.mcp/overrides.json` are implemented in rulesService (packagePolicies, namingConventions, codeStandards merge).
- **Week 6 scope:** Implement global + per-user override configuration (e.g. config file outside workspace) and document full precedence: project → framework → global defaults.

#### Day 3 — Logging

- Implement basic structured logging for context requests and errors
- Decide log sinks (file vs console) for local mode

#### Day 4 — Optimization

- Profile main context pipeline and API endpoints
- Add simple caching where safe (e.g. rules, prompts, templates)

#### Day 5 — Documentation & polish

- Write high-level architecture documentation
- Document all public endpoints and context schema
- Ensure change log is updated per week/day
- Prepare a “getting started” guide for new agents/IDEs

---

## 5. Current Status — What Is Left

**Active phase:** Week 5, Day 5

**Today’s task (Day 5):**

1. Expand `rulesService` to power the `GET /rules` API.
2. Cross-reference `package-policies.json` with detected `package.json` payloads.
3. Hook conflict output into `GET /auto-context`.

**Target structure (end of Week 5):**  
*(Layout is at repo/project root — e.g. `frontend_mcp/` or project root — not a subfolder named `local-mcp/`.)*

```
<project-root>/
├── rules/
│   ├── architecture.json
│   ├── package-policies.json
│   ├── naming-conventions.json
│   └── code-standards.json
├── templates/
│   └── services/
│       ├── axiosBaseQuery.json
│       ├── sseHandler.json
│       ├── featureApi.json
│       └── apiUrls.json
├── prompts/
├── project-types/
├── server.js
└── package.json
```

**Acceptance criteria for Day 1:**

- Server runs locally
- Health endpoint responds successfully
- No architecture logic added yet
- Clean project structure exists

---

## 6. Agent Operating Instructions

**Source of truth:** This document (`.cursor/plans/mcp_master_planning_document_3d951626.plan.md`) and `prompts/AGENT_SYSTEM_PROMPT.md`. Do not rely on `.antigravity/` copies for current behavior — they are historical; update this file and the progress tracker when changing plans.

**Strict rules:**

1. Never invent folder structures
2. Prefer MCP-defined architecture
3. Keep implementation minimal and scalable
4. Build reusable infrastructure, not temporary solutions
5. Do not over-engineer in early weeks
6. Respect weekly roadmap phases
7. Execute only current-day tasks unless explicitly asked

**Architecture stability > speed.**

---

## 7. Agent Workflow (Before Any Implementation)

1. Read the master plan
2. Identify active week/day
3. Confirm task objective
4. Implement only required scope
5. Verify acceptance criteria
6. Update change log

---

## 8. Development Rules

**DO:**

- Build infrastructure before features
- Write modular Node.js code
- Keep MCP IDE independent
- Use structured JSON configuration
- Design APIs reusable by any agent
- Think long-term platform scalability
- Prefer clarity over cleverness
- Keep functions small; separate routes, services, configs

**DO NOT:**

- Skip roadmap phases
- Add unnecessary dependencies
- Over-engineer early weeks
- Implement templates before Week 3
- Implement validation before Week 5
- Hardcode IDE-specific logic
- Modify architecture without justification
- Build templates or validation early

---

## 9. Client Support Strategy


| Client          | Mechanism                                                      |
| --------------- | -------------------------------------------------------------- |
| **Cursor**      | File-based context via `.mcp/context.json`                     |
| **Antigravity** | API tools: `GET /auto-context`, `GET /templates`, `GET /rules` |


One MCP brain → multiple agents.

---

## 10. Implementation Style

**Expected backend structure:**

```
routes/
services/
config/
core/
```

**Response format for agents:**

1. Understanding of task
2. Implementation plan
3. Code implementation
4. Verification steps
5. Next recommended action

---

## 11. Error Prevention

If a requested action violates the roadmap: **STOP**. Explain the conflict and request confirmation before proceeding.

---

## 12. Future Major Upgrades

- Self-learning MCP
- AI architecture validator
- Team shared MCP
- Dev productivity platform
- AI reviewer agent

---

## 13. Change Log


| Day   | Updates                                 |
| ----- | --------------------------------------- |
| Day 1 | Project initialized, MCP server created |


---

## 14. Next Execution

Weeks 1–4 are complete. Next: **Week 5 Day 5** (expand rulesService, expose `GET /rules`, add conflict detection and `conflicts` array to `GET /auto-context`). Do not start Week 5 Day 1–4 work without explicit approval; treat rule files and rulesService as already in place.

---

## 15. Deliverable: New Merged File

**Status:** Superseded. The merged content lives in this file (`.cursor/plans/mcp_master_planning_document_3d951626.plan.md`). No separate `.antigravity/MCP_UNIFIED_MASTER_PLAN.md` is required unless you want a copy there. Original files `.antigravity/AI_MCP_MASTER_PLAN.md` and `.antigravity/AGENT_SYSTEM_PROMPT.md` remain as historical reference.