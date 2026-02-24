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

// ---------------------------------------------------------------------------
// Load both rule files at module load time (in-memory, synchronous).
// Any load error will crash startup intentionally — broken rules = broken MCP.
// ---------------------------------------------------------------------------

const architectureRules = loadRuleFile("architecture.json")
const packagePolicies = loadRuleFile("package-policies.json")

// ---------------------------------------------------------------------------
// Public internal API
// ---------------------------------------------------------------------------

/**
 * Returns the complete merged rules payload.
 * In Week 4/6, this will merge framework adapter rules and project overrides on top.
 *
 * @returns {{ architecture: object, packagePolicies: object }}
 */
function getRules() {
  return {
    architecture: architectureRules,
    packagePolicies: packagePolicies,
  }
}

/**
 * Returns only the architecture rules (Level 1 — Absolute).
 * These govern folder structure and file placement.
 *
 * @returns {object}
 */
function getArchitectureRules() {
  return architectureRules
}

/**
 * Returns only the package policies (Level 2 — Policy-based).
 * These govern package conflict modes and preferred libraries.
 *
 * @returns {object}
 */
function getPackagePolicies() {
  return packagePolicies
}

/**
 * Returns the conflict mode for a specific package category.
 * If the category is not listed → returns null (= follow user freely).
 *
 * @param {string} category - e.g. "stateManagement", "css", "httpClient"
 * @returns {{ conflictMode: string, preferred: string, askMessage?: string } | null}
 */
function getConflictModeForCategory(category) {
  const categories = packagePolicies.categories || {}
  if (!categories[category]) {
    // Unknown category → unknown package rule: follow user freely
    return null
  }
  const { conflictMode, preferred, askMessage, notes } = categories[category]
  return { conflictMode, preferred, askMessage, notes }
}

/**
 * Returns the loaded version numbers for both rule files.
 * Useful for startup logging and context payloads.
 *
 * @returns {{ architectureVersion: string, packagePoliciesVersion: string }}
 */
function getRuleVersions() {
  return {
    architectureVersion: architectureRules._meta?.version ?? "unknown",
    packagePoliciesVersion: packagePolicies._meta?.version ?? "unknown",
  }
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

module.exports = {
  getRules,
  getArchitectureRules,
  getPackagePolicies,
  getConflictModeForCategory,
  getRuleVersions,
}
