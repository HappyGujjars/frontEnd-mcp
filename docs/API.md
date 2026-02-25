# MCP Public API

Base URL: `http://localhost:4000` (configurable via `config/constants.js`).

All JSON responses include a `version` field (or `_meta.version` for auto-context) indicating the MCP server version.

---

## If you only use `GET /auto-context`

If Cursor (or any client) is given **only** `http://localhost:4000/auto-context`, that one call already returns:

- **Rules** — full architecture and package-policies for the project type and workspace  
- **Templates list** — id, type, framework, displayName, description for each template (no code)  
- **Prompt metadata** — path and instructions for the system prompt  
- **Project type and conflicts**

So for that client:

| Endpoint | Meaning when you already have auto-context |
|----------|---------------------------------------------|
| **GET /rules** | **Redundant** — same rules are inside `auto-context.rules`. Kept for clients that only want rules (e.g. a small “rules only” request) or for future query params. |
| **GET /templates** | **Redundant** — same list is in `auto-context.templates.list`. Kept for clients that only want the template list or for filtering. |
| **GET /templates/:id** | **Still required** — auto-context does **not** include the full template body (the code pattern, `inputs`, `output`, co-located files). When the agent needs to **scaffold** from a template, it must call `GET /templates/:id` with one of the IDs from the list. |

So the only extra API that adds meaning on top of a single auto-context URL is **GET /templates/:id** — that’s where the actual template content (code + placeholders) lives. The payload would be too large if every template body were embedded in auto-context.

---

## Endpoints

### GET /health

Health check.

**Response (200):**

```json
{
  "status": "ok",
  "message": "MCP Running",
  "version": "0.1.0",
  "name": "Frontend MCP"
}
```

---

### GET /auto-context

Returns the full context payload for the current workspace (and detected project type). Use this to inject rules, templates list, conflicts, and system prompt metadata into an AI session.

**Response (200):** See `core/CONTEXT_SCHEMA.md`. Top-level keys: `_meta`, `project`, `rules` (including `versions`, `authorityLevels`, `architecture`, `packagePolicies`, `conflicts`), `templates`, `systemPrompt`.

**Caching:** Response may be cached for up to 30 seconds for the same workspace and project type.

---

### GET /rules

Returns the merged rules (architecture, packagePolicies, namingConventions, codeStandards) for the current project type and workspace. Includes global and project overrides when present.

**Response (200):**

```json
{
  "version": "0.1.0",
  "architecture": { ... },
  "packagePolicies": { ... },
  "namingConventions": { ... },
  "codeStandards": { ... }
}
```

---

### GET /templates

Lists available templates (id, type, framework, displayName, description). Filtering by project type is applied when generating context; this endpoint returns all templates the server knows about.

**Response (200):**

```json
{
  "version": "0.1.0",
  "templates": [
    { "id": "...", "type": "...", "framework": "...", "displayName": "...", "description": "..." }
  ]
}
```

---

### GET /templates/:id

Returns the full template definition for the given id (including parameters and raw template body). Used by agents to scaffold code.

**Response (200):** Template object with `version`, `id`, `template`, `parameters`, etc.

**Response (404):** `{ "version": "0.1.0", "error": "Template '...' not found." }`

---

## Workspace

When the server is started with a workspace (e.g. `--workspace=/path/to/app` or `WORKSPACE_PATH=/path`), context and rules use that path for project overrides (`.mcp/overrides.json`) and package.json–based conflict detection. Without a workspace, conflicts are empty and overrides are limited to global/user config.
