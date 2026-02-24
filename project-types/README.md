# project-types/

## Purpose

The `project-types/` directory contains **framework-specific adapter folders**.

Each sub-folder is an adapter for one frontend technology (React, Next.js, Vite, etc.). Adapters contain framework-specific rules, templates, and prompt extensions that override or extend the global defaults defined in `rules/`, `templates/`, and `prompts/`.

## Design Philosophy

The core MCP platform is **framework-agnostic**. All framework-specific behavior lives here — the core never hardcodes React or any other framework. This makes adding a new framework as simple as:

1. Creating a new folder: `project-types/<type>/`
2. Registering it in `config/registry.js`
3. Adding detection logic in `services/frameworkDetector.js`

## Folder Structure

```
project-types/
├── README.md            → This file
└── react/               → React adapter (first and primary adapter)
    ├── README.md        → React-specific notes
    ├── rules/
    │   └── architecture.json   → React folder structure rules (overrides global)
    ├── templates/
    │   ├── components/         → React-specific component templates
    │   ├── forms/              → Formik + Zod form templates
    │   └── hooks/              → React custom hook templates
    └── prompts/
        └── extensions.md       → React-specific prompt additions
```

## Adapter Lookup Order (Priority)

```
1. Global defaults     → rules/*.json, templates/, prompts/
2. Framework adapter   → project-types/<type>/rules/, templates/, prompts/
3. Project overrides   → .mcp/overrides.json (Week 6)

Higher number = higher priority (wins on conflict).
Exception: architecture.json (Level 1) cannot be overridden at any level.
```

## Currently Supported Frameworks

| Folder   | Framework | Status                                                 |
| -------- | --------- | ------------------------------------------------------ |
| `react/` | React JS  | Planned — Week 1 Day 2 skeleton, full content Week 3–5 |

## Week

This folder is created in **Week 1, Day 2**. The React adapter is populated in **Week 3–5**.
