---
name: MCP Master Planning Document
overview: Historical record of the MCP platform — what was built, vision, and development rules. Update this file when making future changes (with AI).
todos: []
isProject: false
---

# MCP Platform — Unified Master Planning Document

**Record type:** This document is a **historical record** of what was built in this project. The work is complete; it is kept for reference. **When you make future changes to the MCP (with AI or otherwise), update this file** so the record stays accurate.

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

## 4. Implementation Status

The 6-week implementation is complete. For rules and template design, see the Rules System plan.

---

## 5. Current Status — What Is Built

**Target structure (at repo/project root):**

```
<project-root>/
├── rules/
│   ├── architecture.json
│   ├── package-policies.json
│   ├── naming-conventions.json
│   └── code-standards.json
├── templates/
│   └── services/
├── prompts/
├── project-types/
│   ├── react/
│   ├── vite/
│   │   └── scaffold.json       ← Create-app: steps for Vite + React
│   └── next/
│       └── scaffold.json       ← Create-app: steps for Next.js
├── services/
│   └── scaffoldService.js      ← Intent-based scaffold payload (vite-react | next)
├── routes/
│   └── mcpRoutes.js            ← GET /scaffold?projectType= ; GET /auto-context?intent=
├── core/
│   └── contextPipeline.js      ← generate({ intent }) for empty-folder context
├── bin/
│   └── mcp-stdio.js            ← MCP tool get_scaffold_instructions(projectType)
├── .cursor/
│   └── rules/
│       └── create-app-mcp.mdc  ← Rule: call get_scaffold_instructions on "create X app"
├── server.js
└── package.json
```

**APIs:** `GET /health`, `GET /auto-context` (optional `?intent=vite-react|next`), `GET /rules`, `GET /templates`, `GET /templates/:id`, `**GET /scaffold?projectType=vite-react|next`.

---

## 6. Agent Operating Instructions

**Source of truth:** This document (`.cursor/plans/mcp_master_planning_document_3d951626.plan.md`) and `prompts/AGENT_SYSTEM_PROMPT.md` when present. Update this file when changing plans.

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

| Client          | Mechanism                                                                                                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Cursor**      | MCP stdio bridge (`bin/mcp-stdio.js`): tools `get_auto_context`, `get_rules`, `get_templates`, `get_template`, `**get_scaffold_instructions`. File-based context via `.mcp/context.json`. |
| **Antigravity** | API tools: `GET /auto-context`, `GET /templates`, `GET /rules`, `GET /scaffold?projectType=vite-react                                                                                     |

One MCP brain → multiple agents.

**Create-app flow (empty folder):** When the user says "create a react app" or "create next app", the AI calls `**get_scaffold_instructions(projectType)` with `vite-react` or `next`. The MCP returns scaffold steps (e.g. `npm create vite@latest . -- --template react`) plus rules and templates for that stack. A Cursor rule (`.cursor/rules/create-app-mcp.mdc`) instructs the AI to call this tool first in that case. Optional: `GET /auto-context?intent=vite-react|next` returns context by intent when the workspace is empty.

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

| Day             | Updates                                                            |
| --------------- | ------------------------------------------------------------------ |
| Day 1           | Project initialized, MCP server created                            |
| Create-App flow | **Intent-based create-app:** `GET /scaffold?projectType=vite-react |

---

## 14. Next Execution

For future changes, follow Sections 6–8. **When you change the MCP (with AI or manually), update this document and the Rules System plan** so the historical record stays accurate.

---

## 15. Deliverable: New Merged File

**Status:** This file is the single source of truth and a historical record of what was built. The former .antigravity sources were removed after merge. Keep this file updated when making future changes.
