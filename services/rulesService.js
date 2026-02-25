"use strict"

const path = require("path")
const paths = require("../config/paths")

// ---------------------------------------------------------------------------
// rulesService — In-memory rules loader
//
// Responsibilities:
//   - Load rules/architecture.json and rules/package-policies.json at startup
//   - Expose a clean internal API for the rest of the server to consume
//   - Never know about HTTP (no req/res here — that's routes' job)
//
// Usage:
//   const rulesService = require("./services/rulesService")
//   const rules        = rulesService.getRules()
//   const arch         = rulesService.getArchitectureRules()
//   const policies     = rulesService.getPackagePolicies()
//
// Merge order (higher = higher priority, wins on conflict):
//   1. Core rules (rules/*.json)                   ← loaded here (Week 1)
//   2. Framework adapter rules                      ← project-types/<type>/rules/ (Week 4)
//   3. Project-level overrides                      ← .mcp/overrides.json (Week 6)
//
// Note: Architecture rules (Level 1) can NEVER be overridden at any level.
// ---------------------------------------------------------------------------

// Paths come from config/paths.js — never call path.resolve() directly in services
const RULES_DIR = paths.rulesDir

/**
 * Load a JSON rule file from the rules/ directory.
 * Throws a clear error if the file is missing or contains invalid JSON.
 *
 * @param {string} filename - e.g. "architecture.json"
 * @returns {object} Parsed JSON object
 */
function loadRuleFile(filename) {
  const filePath = path.join(RULES_DIR, filename)
  try {
    // Using require() gives us in-memory caching automatically.
    // For hot-reload support in a later week, swap this to fs.readFileSync + JSON.parse.
    return require(filePath)
  } catch (err) {
    if (err.code === "MODULE_NOT_FOUND") {
      throw new Error(
        `[rulesService] Rule file not found: ${filePath}\n` +
          `Make sure "${filename}" exists in the rules/ directory.`,
      )
    }
    if (err instanceof SyntaxError) {
      throw new Error(
        `[rulesService] Invalid JSON in rule file: ${filePath}\n` +
          `Fix the JSON syntax error: ${err.message}`,
      )
    }
    throw err
  }
}

const fs = require("fs")

function isObject(item) {
  return item && typeof item === "object" && !Array.isArray(item)
}

function deepMerge(target, ...sources) {
  if (!sources.length) return target
  const source = sources.shift()

  if (isObject(target) && isObject(source)) {
    for (const key in source) {
      if (isObject(source[key])) {
        if (!target[key]) Object.assign(target, { [key]: {} })
        deepMerge(target[key], source[key])
      } else {
        Object.assign(target, { [key]: source[key] })
      }
    }
  }
  return deepMerge(target, ...sources)
}

function loadJsonSafe(absolutePath) {
  if (!fs.existsSync(absolutePath)) return null
  try {
    const raw = fs.readFileSync(absolutePath, "utf-8")
    return JSON.parse(raw)
  } catch (e) {
    console.warn(
      `[MCP WARNING] Failed to parse JSON rule override at ${absolutePath}`,
      e.message,
    )
    return null
  }
}

// ---------------------------------------------------------------------------
// Load all rule files at module load time (in-memory, synchronous).
// Any load error will crash startup intentionally — broken rules = broken MCP.
// ---------------------------------------------------------------------------

const architectureRules = loadRuleFile("architecture.json")
const packagePolicies = loadRuleFile("package-policies.json")
const namingConventions = loadRuleFile("naming-conventions.json")
const codeStandards = loadRuleFile("code-standards.json")

// ---------------------------------------------------------------------------
// Public internal API
// ---------------------------------------------------------------------------

/**
 * Returns the complete merged rules payload.
 * In Week 4/6, this will merge framework adapter rules and project overrides on top.
 *
 * @param {string} projectType
 * @param {string} workspacePath
 * @returns {{ architecture: object, packagePolicies: object, namingConventions: object, codeStandards: object }}
 */
function getRules(projectType, workspacePath) {
  return {
    architecture: getArchitectureRules(projectType, workspacePath),
    packagePolicies: getPackagePolicies(projectType, workspacePath),
    namingConventions: getNamingConventions(projectType, workspacePath),
    codeStandards: getCodeStandards(projectType, workspacePath),
  }
}

/**
 * Returns only the architecture rules (Level 1 — Absolute).
 * These govern folder structure and file placement.
 *
 * @param {string} projectType
 * @param {string} workspacePath
 * @returns {object}
 */
function getArchitectureRules(projectType, workspacePath) {
  const merged = deepMerge({}, JSON.parse(JSON.stringify(architectureRules)))

  if (projectType && projectType !== "unknown") {
    const frameworkPath = path.join(
      paths.projectTypesDir,
      projectType,
      "rules",
      "architecture.json",
    )
    const frameworkRules = loadJsonSafe(frameworkPath)
    if (frameworkRules) deepMerge(merged, frameworkRules)
  }

  // Level 1 rules cannot be overridden at the project level
  return merged
}

/**
 * Returns only the package policies (Level 2 — Policy-based).
 * These govern package conflict modes and preferred libraries.
 *
 * @param {string} projectType
 * @param {string} workspacePath
 * @returns {object}
 */
function getPackagePolicies(projectType, workspacePath) {
  const merged = deepMerge({}, JSON.parse(JSON.stringify(packagePolicies)))

  if (projectType && projectType !== "unknown") {
    const frameworkPath = path.join(
      paths.projectTypesDir,
      projectType,
      "rules",
      "package-policies.json",
    )
    const frameworkRules = loadJsonSafe(frameworkPath)
    if (frameworkRules) deepMerge(merged, frameworkRules)
  }

  if (workspacePath) {
    const overridesPath = path.join(workspacePath, ".mcp", "overrides.json")
    const overrides = loadJsonSafe(overridesPath)
    if (overrides && overrides.packagePolicies) {
      deepMerge(merged, overrides.packagePolicies)
    }
  }

  return merged
}

/**
 * Returns the naming conventions.
 *
 * @param {string} projectType
 * @param {string} workspacePath
 * @returns {object}
 */
function getNamingConventions(projectType, workspacePath) {
  const merged = deepMerge({}, JSON.parse(JSON.stringify(namingConventions)))

  if (projectType && projectType !== "unknown") {
    const frameworkPath = path.join(
      paths.projectTypesDir,
      projectType,
      "rules",
      "naming-conventions.json",
    )
    const frameworkRules = loadJsonSafe(frameworkPath)
    if (frameworkRules) deepMerge(merged, frameworkRules)
  }

  if (workspacePath) {
    const overridesPath = path.join(workspacePath, ".mcp", "overrides.json")
    const overrides = loadJsonSafe(overridesPath)
    if (overrides && overrides.namingConventions) {
      deepMerge(merged, overrides.namingConventions)
    }
  }

  return merged
}

/**
 * Returns the code standards.
 *
 * @param {string} projectType
 * @param {string} workspacePath
 * @returns {object}
 */
function getCodeStandards(projectType, workspacePath) {
  const merged = deepMerge({}, JSON.parse(JSON.stringify(codeStandards)))

  if (projectType && projectType !== "unknown") {
    const frameworkPath = path.join(
      paths.projectTypesDir,
      projectType,
      "rules",
      "code-standards.json",
    )
    const frameworkRules = loadJsonSafe(frameworkPath)
    if (frameworkRules) deepMerge(merged, frameworkRules)
  }

  if (workspacePath) {
    const overridesPath = path.join(workspacePath, ".mcp", "overrides.json")
    const overrides = loadJsonSafe(overridesPath)
    if (overrides && overrides.codeStandards) {
      deepMerge(merged, overrides.codeStandards)
    }
  }

  return merged
}

/**
 * Returns the conflict mode for a specific package category.
 * If the category is not listed → returns null (= follow user freely).
 *
 * @param {string} category - e.g. "stateManagement", "css", "httpClient"
 * @param {string} projectType
 * @param {string} workspacePath
 * @returns {{ conflictMode: string, preferred: string, askMessage?: string } | null}
 */
function getConflictModeForCategory(category, projectType, workspacePath) {
  const policies = getPackagePolicies(projectType, workspacePath)
  const categories = policies.categories || {}
  if (!categories[category]) {
    // Unknown category → unknown package rule: follow user freely
    return null
  }
  const { conflictMode, preferred, askMessage, notes } = categories[category]
  return { conflictMode, preferred, askMessage, notes }
}

/**
 * Returns the loaded version numbers for rule files.
 * Useful for startup logging and context payloads.
 *
 * @param {string} projectType
 * @param {string} workspacePath
 * @returns {{ architectureVersion: string, packagePoliciesVersion: string, namingConventionsVersion: string, codeStandardsVersion: string }}
 */
function getRuleVersions(projectType, workspacePath) {
  const arch = getArchitectureRules(projectType, workspacePath)
  const pkgPol = getPackagePolicies(projectType, workspacePath)
  const namingConv = getNamingConventions(projectType, workspacePath)
  const codeStds = getCodeStandards(projectType, workspacePath)

  return {
    architectureVersion: arch._meta?.version ?? "unknown",
    packagePoliciesVersion: pkgPol._meta?.version ?? "unknown",
    namingConventionsVersion: namingConv._meta?.version ?? "unknown",
    codeStandardsVersion: codeStds._meta?.version ?? "unknown",
  }
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

module.exports = {
  getRules,
  getArchitectureRules,
  getPackagePolicies,
  getNamingConventions,
  getCodeStandards,
  getConflictModeForCategory,
  getRuleVersions,
}
