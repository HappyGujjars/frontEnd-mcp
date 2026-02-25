---
name: MCP Fresh vs Existing Project Plan
overview: Focus on fresh-project flow only; existing projects stay unchanged. Documents what we do for fresh and what is necessary to make the flow complete.
todos: []
isProject: false
---

# MCP: Fresh Project vs Existing Project Plan

**Scope:** Rules and behavior split into two scenarios. **For now we focus only on the fresh-project flow.** Existing projects: **do not change** what already works (detection, overrides, conflicts, auto-context without intent).

**Parent:** [mcp_master_planning_document_3d951626.plan.md](mcp_master_planning_document_3d951626.plan.md)

---

## 1. Two Scenarios

| Scenario             | Meaning                                                                                                      | MCP behavior                                                                                                                                                               | Our focus                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| **Fresh project**    | User starts in an **empty folder** (no `package.json`). Says e.g. "create a react app" or "create next app". | Intent-based: AI calls `get_scaffold_instructions(projectType)`. MCP returns scaffold steps + rules + templates for that stack. AI runs steps then generates code per MCP. | **Yes — focus here.**                         |
| **Existing project** | User has an **existing codebase** (has `package.json`). Opens it and asks for features, refactors, etc.      | Detection-based: project type from `package.json`, `get_auto_context` / `get_rules` return merged rules and conflicts. Overrides from `.mcp/overrides.json` apply.         | **No changes.** Leave current behavior as-is. |

**Rule:** When adding or changing rules (React, Vite, Next, etc.), design so that:

- **Fresh:** The same rules apply from the first file (via scaffold payload).
- **Existing:** We do not change how detection, overrides, or conflict resolution work today.

---

## 2. What We Already Do for Fresh (As of Today)

When the user says "create a react app" or "create next app" in an empty folder:

1. **Trigger:** Cursor rule (`.cursor/rules/create-app-mcp.mdc`) tells the AI to call `**get_scaffold_instructions(projectType)` with `vite-react` or `next`.
2. **MCP response:** `GET /scaffold?projectType=vite-react|next` (or the MCP tool) returns:

- **scaffoldSteps** — ordered steps (e.g. run `npm create vite@latest . -- --template react`, then `npm install`, then "Apply MCP folder structure").
- **rules** — architecture, packagePolicies, namingConventions, codeStandards for that project type (same as after detection).
- **templates** — list of template ids; AI can call `GET /templates/:id` to scaffold components, hooks, services.
- **systemPrompt** — reference to agent instructions.

1. **AI flow:** AI runs the commands from scaffold steps, creates any missing MCP-required folders (step 3 description), then uses the returned rules and templates for all generated code.
2. **Optional:** `GET /auto-context?intent=vite-react|next` gives context by intent if the client prefers a single context endpoint for an empty workspace.

**Already in place:** `scaffoldService`, `project-types/vite/scaffold.json`, `project-types/next/scaffold.json`, MCP tool, Cursor rule, intent on auto-context. No changes to existing-project detection or overrides.

---

## 3. What We Need to Make — Necessary for Fresh

Below are the **necessary** items to make the fresh-project flow solid. Nothing here touches existing-project behavior.

### 3.1 Make “Apply MCP folder structure” actionable (necessary)

**Today:** Step 3 in scaffold is a text description: “Ensure src/ contains … Create any missing directories.”

**Necessary:** So the AI (and humans) know exactly what to create, the scaffold payload should include a **required-folders** list per project type, derived from the same source as rules (e.g. from `architecture.json` or the adapter’s architecture). That way:

- The AI can create exactly those folders after running the CLI scaffold.
- No new API; just extend the scaffold payload (or the content of `scaffold.json`) to include e.g. `requiredFolders: ["src/components", "src/pages", …]` for Vite and the equivalent for Next (e.g. `app/` plus any MCP-required dirs).

**Suggestion:** Add to `scaffoldService.getScaffoldPayload()` a field like `requiredFolders` (or embed in each scaffold step 3 in the JSON) from the project-type architecture rules so it’s one source of truth.

### 3.2 One-page “Fresh project with MCP” (necessary)

**Necessary:** A short doc (e.g. in `docs/` or a section in GETTING_STARTED) that explains the **fresh project** flow:

- User opens an **empty folder** in Cursor with MCP configured.
- User says “create a react app” or “create next app”.
- AI calls `get_scaffold_instructions`, runs the returned steps, creates required folders, then follows MCP rules and templates.
- No need to run anything manually except having MCP and Cursor set up.

This sets the right expectation and avoids confusion with the existing-project flow.

### 3.3 Keep scaffold commands accurate (necessary)

**Necessary:** Periodically (or when we touch scaffold) verify that:

- Vite: `npm create vite@latest . -- --template react` (or the current recommended command) works and produces a structure that matches our Vite architecture (e.g. `src/`).
- Next: `npx create-next-app@latest .` (and any flags we recommend) work and match our Next architecture (e.g. App Router, `app/`).

If upstream CLIs change, update only `project-types/vite/scaffold.json` and `project-types/next/scaffold.json`. No change to existing-project logic.

### 3.4 Install required packages from packagePolicies + setup (necessary)

**Necessary:** After the CLI scaffold and folder structure, the fresh project must install the **preferred packages** from `rules/package-policies.json` (and project-type overrides) so the stack matches MCP from day one. Include in scaffold steps (or a single “Setup MCP stack” step):

- **State + data:** `@reduxjs/toolkit` (RTK Query included).
- **HTTP:** `axios` (REST only; SSE uses native fetch — no axios for streams).
- **CSS:** **Tailwind** — install via package (e.g. `npm install -D tailwindcss postcss autoprefixer`), add **Tailwind config file** (e.g. `tailwind.config.js` or `tailwind.config.ts`), PostCSS config, and **verify it works** (e.g. add a test utility class, run `npm run build` or `npm run dev`, confirm Tailwind applies). User will provide Tailwind config templates later; plan should reference them.
- **Forms:** `formik` (useFormik pattern).
- **Validation:** `zod`.
- **Dates:** `date-fns`.
- **Toasts/notifications:** `sonner` — install and add provider to app root so toasts work.
- **Icons:** `lucide-react`.
- **Routing (Vite/React):** `react-router-dom`.
- **Testing:** `vitest`, `@testing-library/react`, jsdom — install and **verify tests run** (e.g. one smoke test).
- **Linting:** `eslint`, `prettier` (and TS/React configs as needed).

**Env setup:** Add `.env.example` and app env loading (e.g. `VITE`_ for Vite, `NEXT*PUBLIC`_ for Next) so the project has a clear, latest env pattern from the start.

### 3.5 Axios + RTK + dummy API reference (necessary)

**Necessary:** After packages are installed, add a **reference setup** so the fresh project follows MCP patterns from the first API call:

- **axiosBaseQuery** — RTK Query base query using axios (baseURL from env, auth header, 401 handling). Use MCP template when available.
- **apiUrls** — Single `src/services/apiUrls.ts` (or equivalent) with a **dummy/reference** endpoint (e.g. `GET /api/health` or `GET /api/example`) so structure is clear.
- **Feature API slice** — One RTK `createApi` slice that uses the base query and calls the dummy endpoint; export hooks. This is the reference for all future API slices.
- **Store** — Configure store with the API middleware and reducer; wrap app with Provider.

Templates for these will be added (axios base query, feature API slice, apiUrls); user may provide more later.

### 3.6 Tailwind: package-based install, config, and verify (necessary)

**Necessary:** Tailwind must be:

- **Package-based:** Install with the package manager (e.g. `npm install -D tailwindcss postcss autoprefixer`), not “just install” without proper deps. Use the official Tailwind + PostCSS setup for the framework (Vite/Next).
- **Config file:** Add `tailwind.config.js` (or `.ts`) and `postcss.config.js` (or equivalent) so Tailwind is correctly configured. User will provide config templates later; plan lists “Tailwind config template” in required templates.
- **Verify working:** After setup, add a simple test (e.g. a div with a Tailwind class) and run dev/build to confirm Tailwind is applied. Optionally add a minimal test (e.g. Vitest) that checks a component using a Tailwind class renders.

### 3.7 Toasts (Sonner) and other packagePolicies items

**Necessary:** From packagePolicies, ensure fresh project has:

- **Toasts:** Install `sonner`, add `<Toaster />` (or equivalent) to app root, and optionally one example of triggering a toast so the pattern is clear.
- **Other categories** (icons, form management, validation, date handling) are satisfied by the installed packages above; first use can follow templates when we add them.

### 3.8 Optional (nice-to-have, not required for “necessary”)

- **First-file hint:** In the scaffold payload or in the Cursor rule, add a short line: “After creating the app and folders, consider scaffolding the first component (or page) via `get_template` so the first file is MCP-compliant.” Not a new API, just guidance.
- **Post-scaffold checklist:** Optional list of checks the AI can run (e.g. “required folders exist”, “no files in wrong place”) — only if we find the AI often misses something; otherwise skip.

---

## 4. Required Templates List (Future)

Templates to add so the fresh-project flow can scaffold a full MCP-compliant stack. Implement when ready; user may provide some templates (e.g. Tailwind config) later.

| Template / asset                | Purpose                                                                                                | Notes                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| **axiosBaseQuery**              | RTK Query base query using axios; baseURL from env; auth header; 401 handling                          | Core template; may already exist under `templates/services/`. |
| **apiUrls**                     | Centralized API URL registry; `API_URLS` with UPPER_SNAKE_CASE keys; dummy/reference endpoint included | Single file; reference endpoint for new projects.             |
| **featureApi** (RTK API slice)  | `createApi` slice using axiosBaseQuery; tagTypes; example query to dummy endpoint; export hooks        | Reference for all feature API slices.                         |
| **sseHandler**                  | SSE stream handler (native fetch, no axios); for future SSE endpoints                                  | If project needs SSE; optional for minimal fresh setup.       |
| **Tailwind config**             | `tailwind.config.js` or `.ts` + PostCSS config for Vite (and optionally Next)                          | User to provide templates later; add to this list when ready. |
| **Env setup**                   | `.env.example` with `VITE`_ / `NEXT*PUBLIC`_ placeholders; app config that reads env                   | So fresh project has clear env pattern.                       |
| **Store setup**                 | `configureStore` with API middleware; root reducer; Provider wrapper                                   | So app uses RTK + API from start.                             |
| **Sonner / Toaster**            | Add Toaster to root layout; optional one-line example of toast trigger                                 | Toasts working from day one.                                  |
| **Vitest + RTL setup**          | `vitest.config.ts`, test setup file, one smoke test (e.g. App or first page)                           | Verify testing works.                                         |
| **First page with dummy fetch** | Optional: one page that calls the dummy API and shows result                                           | Reference for data fetching + UI.                             |
| **Form with Formik + Zod**      | Optional: one form with useFormik and Zod validation                                                   | Reference for forms + validation.                             |

**Note:** Existing templates in `templates/services/` and `project-types/*/templates/` should be reused where they match. This list is the **required set for a complete fresh project**; add more as needed (e.g. hooks, components) without changing existing-project behavior.

---

## 5. What We Do Not Do (Existing Project)

- Do **not** change how project type is detected from `package.json`.
- Do **not** change `get_auto_context` (without `intent`) or `get_rules` for existing workspaces.
- Do **not** change conflict resolution, `.mcp/overrides.json`, or package-policy behavior for existing projects.
- Do **not** add new behavior that assumes “existing project” unless we start a separate plan for that later.

---

## 6. Summary

| Area                    | Action                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Fresh project**       | Focus. We already have: trigger, scaffold steps, rules/templates in response, Cursor rule, optional intent.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Necessary for fresh** | (1) Required-folders list from architecture. (2) One-page doc “Fresh project with MCP”. (3) Accurate scaffold commands. (4) **Install required packages from packagePolicies** (RTK, axios, Tailwind, formik, zod, date-fns, sonner, lucide-react, react-router-dom, vitest + RTL, eslint + prettier). (5) **Env setup** (latest pattern, .env.example). (6) **Tailwind**: package-based install, config file, verify working (user to provide config templates later). (7) **Axios + RTK + dummy API** reference (base query, apiUrls, feature slice, store). (8) **Toasts** (Sonner) + provider. (9) **Testing** installed and verified. |
| **Required templates**  | axiosBaseQuery, apiUrls, featureApi (RTK slice + dummy API), Tailwind config (later), env setup, store setup, Sonner/Toaster, Vitest + RTL setup; optional: first page with dummy fetch, form with Formik + Zod. See §4.                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Existing project**    | No changes. Leave detection, overrides, and conflicts as they work today.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

When we add or refine rules for React, Vite, or Next, we follow this: **fresh** gets them via the scaffold payload from day one; **existing** keeps current behavior and is not modified by this plan.
