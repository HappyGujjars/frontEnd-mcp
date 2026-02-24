# rules/

## Purpose

The `rules/` directory is the **AI enforcement layer** of the MCP platform.

It contains JSON configuration files that tell AI agents where to place files, which packages are preferred, how to name things, and what code patterns are required or forbidden.

## Authority Levels

### Level 1 — Absolute Authority (always enforced, no exceptions)

- **File:** `architecture.json`
- Governs: folder structure, file placement, forbidden patterns
- Even if the user explicitly asks to deviate, AI must follow these rules

### Level 2 — Policy-Based Authority (enforced only if defined here)

- **Files:** `package-policies.json`, `naming-conventions.json`, `code-standards.json`
- Governs: package choices, naming rules, code quality standards
- If a package/tool is NOT listed → AI follows user freely, no interference

## Conflict Modes (package-policies.json)

| Mode       | AI Behavior                                             |
| ---------- | ------------------------------------------------------- |
| `strict`   | Refuses the non-standard package, blocks and explains   |
| `warn`     | Uses MCP-preferred, notifies user of conflict           |
| `adaptive` | Detects existing project choice and silently follows it |
| `ask`      | Pauses and asks user before proceeding                  |

## Files in This Folder

```
rules/
├── README.md                  → This file (human-readable explanation)
├── architecture.json          → Level 1: Folder structure and file placement rules (Week 5)
├── package-policies.json      → Level 2: Package conflict modes and preferences (Week 5)
├── naming-conventions.json    → Level 2: File, component, function, variable naming (Week 5)
└── code-standards.json        → Level 2: Code patterns, anti-patterns, TS standards (Week 5)
```

## How AI Agents Consume Rules

- `GET /auto-context` — includes active rules summary + detected conflicts array
- `GET /rules` — returns full rules payload for deep inspection

## Unknown Package Rule

If a package or tool is **not listed** in `package-policies.json`:

- AI must **not interfere**
- AI must **follow the user's choice freely**
- No warning, no question — just execute

## Week

This folder is created in **Week 1, Day 2**. Rules files are authored in **Week 5**.
