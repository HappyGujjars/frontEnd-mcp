"use strict"

const fs = require("fs")
const path = require("path")

// ---------------------------------------------------------------------------
// workspaceService — Workspace Awareness Logic (Week 2, Day 2)
//
// Responsibilities:
//   - Keep track of the target project workspace path
//   - Read basic metadata (folder name, existence of package.json)
//   - Serve this metadata into the `/auto-context` pipeline
// ---------------------------------------------------------------------------

let currentWorkspace = null
let workspaceMeta = {
  isConfigured: false,
  path: null,
  name: null,
  hasPackageJson: false,
}

/**
 * Initializes the workspace service with a target path.
 * Checks if the target path is valid and reads basic metadata.
 *
 * @param {string|null} workspacePath
 */
function init(workspacePath) {
  if (!workspacePath) {
    console.log(
      "[MCP] No target workspace provided. Run with --workspace=/path or WORKSPACE_PATH=/path",
    )
    return
  }

  const absolutePath = path.resolve(workspacePath)

  if (!fs.existsSync(absolutePath)) {
    console.warn(
      `[MCP WARNING] Provided workspace path does not exist: ${absolutePath}`,
    )
    return
  }

  const stat = fs.statSync(absolutePath)
  if (!stat.isDirectory()) {
    console.warn(
      `[MCP WARNING] Provided workspace path is not a directory: ${absolutePath}`,
    )
    return
  }

  // Set core metadata
  currentWorkspace = absolutePath
  workspaceMeta.isConfigured = true
  workspaceMeta.path = absolutePath
  workspaceMeta.name = path.basename(absolutePath)

  // Basic check for package.json
  const pkgPath = path.join(absolutePath, "package.json")
  if (fs.existsSync(pkgPath)) {
    workspaceMeta.hasPackageJson = true
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"))
      if (pkg.name) {
        workspaceMeta.name = pkg.name // Use project name from package.json if available
      }
    } catch (e) {
      console.warn(
        `[MCP WARNING] Could not parse package.json in ${absolutePath}`,
      )
    }
  }

  console.log(
    `[MCP] Target workspace linked: ${workspaceMeta.name} (${absolutePath})`,
  )
}

/**
 * Returns the current workspace metadata.
 *
 * @returns {object}
 */
function getWorkspaceMeta() {
  return workspaceMeta
}

module.exports = {
  init,
  getWorkspaceMeta,
}
