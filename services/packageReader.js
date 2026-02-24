"use strict"

const fs = require("fs")
const path = require("path")

// ---------------------------------------------------------------------------
// packageReader — Project Intelligence Layer (Week 4, Day 1)
//
// Responsibilities:
//   - Open and safely parse the currently targeted workspace's package.json
//   - Extract specific architectural fields (dependencies, scripts, name)
//   - Gracefully handle situations where no package.json exists or it's malformed
//   - Return a strictly structured object for the framework detection engine
// ---------------------------------------------------------------------------

let cachedPackageData = null

/**
 * Normalizes an object to ensure it is never undefined
 */
function normalizeObject(obj) {
  if (!obj || typeof obj !== "object") {
    return {}
  }
  return obj
}

/**
 * Core function to read and sanitize the package.json payload
 *
 * @param {string} workspacePath - Absolute path to the user's project
 * @returns {object|null} - The validated subset of package.json or null if invalid
 */
function readPackageJson(workspacePath) {
  // Return cached result if already parsed for this exact path
  if (cachedPackageData && cachedPackageData._sourcePath === workspacePath) {
    return cachedPackageData
  }

  if (!workspacePath) {
    return null
  }

  const pkgPath = path.join(workspacePath, "package.json")

  if (!fs.existsSync(pkgPath)) {
    return null
  }

  try {
    const rawData = fs.readFileSync(pkgPath, "utf-8")
    const parsed = JSON.parse(rawData)

    // Build the sanitized, unified object format for MCP Intelligence
    cachedPackageData = {
      _sourcePath: workspacePath,
      name: parsed.name || "unknown-project",
      version: parsed.version || "0.0.0",
      scripts: normalizeObject(parsed.scripts),
      dependencies: normalizeObject(parsed.dependencies),
      devDependencies: normalizeObject(parsed.devDependencies),
      peerDependencies: normalizeObject(parsed.peerDependencies),
    }

    return cachedPackageData
  } catch (error) {
    console.warn(
      `[MCP WARNING] Failed to parse package.json at ${pkgPath}:`,
      error.message,
    )
    return null
  }
}

/**
 * Public accessor returning the fully formed intelligence payload.
 *
 * @param {string} workspacePath
 */
function getPackageIntelligence(workspacePath) {
  const data = readPackageJson(workspacePath)

  if (!data) {
    return {
      isAvailable: false,
      payload: null,
    }
  }

  return {
    isAvailable: true,
    payload: {
      name: data.name,
      scripts: data.scripts,
      dependencies: data.dependencies,
      devDependencies: data.devDependencies,
    },
  }
}

/**
 * Flushes memory cache (useful for testing or hot-reloads)
 */
function flushCache() {
  cachedPackageData = null
}

module.exports = {
  readPackageJson,
  getPackageIntelligence,
  flushCache,
}
