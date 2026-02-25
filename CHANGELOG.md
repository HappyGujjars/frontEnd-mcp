# Changelog

All notable changes to the MCP platform are documented here. Format is per-week/per-day where relevant.

---

## [Unreleased]

- Week 6: Platform mode (versioning, overrides, logging, cache, docs).

---

## Week 6 — Platform Mode

- **Day 1:** Version in all public API responses (health, rules, templates, templates/:id). Added `docs/VERSIONING.md` (server version, context schema, rule file versions).
- **Day 2:** Global/per-user overrides: load from `MCP_GLOBAL_OVERRIDES` or `~/.mcp/overrides.json`. Merge order in rulesService: core → framework → global → project. Added `docs/OVERRIDES.md` (precedence and file shape).
- **Day 3:** Structured request logging via `services/logger.js` (event, method, path, statusCode, durationMs). Middleware wired in server.js; 4xx/5xx logged as errors.
- **Day 4:** Context pipeline cache: 30s TTL for `generate()` keyed by workspace path and project type. Reduces repeated work for polling clients.
- **Day 5:** Documentation: `docs/ARCHITECTURE.md`, `docs/API.md`, `docs/GETTING_STARTED.md`, this CHANGELOG.

---

## Week 5 — AI Guardrails

- **Day 1:** Rules README expanded; validation engine (architecture + package scopes, pluggable validators).
- **Day 2:** architecture.json verified; folder-structure validator (blocking errors for missing required dirs).
- **Day 3:** package-policies.json completed (16 categories); conflictResolver service (all 4 modes + unknown package pass-through).
- **Day 4:** naming-conventions.json and code-standards.json verified; requiredTsconfigOptions added.
- **Day 5:** GET /rules; conflict detection in auto-context; rules.conflicts and rules.authorityLevels; CONTEXT_SCHEMA updated.

---

## Week 4 — Project Intelligence

- package.json reader; framework detection (React, Next); dynamic context switching; per-project overrides (.mcp/overrides.json) in rulesService.

---

## Week 3 — Template Engine

- Template schema and loader; GET /templates and GET /templates/:id; four service templates (axiosBaseQuery, sseHandler, featureApi, apiUrls); templates in auto-context.

---

## Week 2 — Automatic AI Integration

- .mcp/context.json contract; workspace awareness; context pipeline; bin/generate-context CLI; multi-project testing.

---

## Week 1 — MCP Foundation

- Express server; folder layout (rules, templates, prompts, project-types, core, routes, services, config); architecture and package-policies rules; system prompt; GET /auto-context; nodemon, eslint, prettier.
