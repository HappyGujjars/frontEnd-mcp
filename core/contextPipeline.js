"use strict"

const constants = require("../config/constants")
const rulesService = require("../services/rulesService")
const promptsService = require("../services/promptsService")
const workspaceService = require("../services/workspaceService")
const templatesService = require("../services/templatesService")
const projectTypeDetector = require("../services/projectTypeDetector")
const conflictResolver = require("../services/conflictResolver")
const scaffoldService = require("../services/scaffoldService")

// ---------------------------------------------------------------------------
// contextPipeline — Core Assembly Engine (Week 6 Day 4: optional cache)
// ---------------------------------------------------------------------------

const CACHE_TTL_MS = 30 * 1000 // 30s
let contextCache = { key: null, payload: null, expiresAt: 0 }

/**
 * Builds and returns the structured context payload.
 * Uses a short TTL cache when workspace + projectType are unchanged.
 * When options.intent is provided (e.g. "vite-react", "next"), uses that
 * to resolve project type instead of detection — useful for empty folders.
 *
 * @param {{ intent?: string }} [options] - Optional. intent: "vite-react" | "next" to force project type.
 * @returns {object} The complete context schema
 */
function generate(options = {}) {
  const intent = (options.intent || "").trim().toLowerCase()
  const resolvedType =
    intent && scaffoldService.isSupportedProjectType(intent)
      ? scaffoldService.intentToAdapter(intent)
      : projectTypeDetector.getCurrentProjectType()
  const projectType = resolvedType
  const workspaceMeta = workspaceService.getWorkspaceMeta()
  const cacheKey = `${workspaceMeta.path || ""}:${projectType}:${intent || "detected"}`
  const now = Date.now()
  if (
    contextCache.key === cacheKey &&
    contextCache.payload &&
    contextCache.expiresAt > now
  ) {
    return contextCache.payload
  }

  const ruleVersions = rulesService.getRuleVersions(
    projectType,
    workspaceMeta.path,
  )
  const promptMeta = promptsService.getPromptMetadata()

  const filteredTemplates = templatesService.getAllTemplates(projectType)
  const conflicts = conflictResolver.getConflicts(
    workspaceMeta.path,
    projectType,
  )

  const payload = {
    _meta: {
      version: constants.MCP_VERSION,
      generatedAt: new Date().toISOString(),
    },
    project: {
      type: projectType,
      status: "static",
      workspace: workspaceMeta,
    },
    rules: {
      versions: ruleVersions,
      authorityLevels: {
        level1: "Architecture rules (folder structure, file placement) are absolute. Never override.",
        level2: "Package/naming/code rules apply only when the package or rule is listed in MCP. Unknown = follow user freely.",
      },
      architecture: rulesService.getArchitectureRules(
        projectType,
        workspaceMeta.path,
      ),
      packagePolicies: rulesService.getPackagePolicies(
        projectType,
        workspaceMeta.path,
      ),
      conflicts,
    },
    templates: {
      action:
        "Agents MUST use available templates via GET /templates/:id to scaffold logic.",
      availableCount: filteredTemplates.length,
      list: filteredTemplates,
    },
    systemPrompt: {
      path: promptMeta.path,
      filename: promptMeta.filename,
      sizeBytes: promptMeta.sizeBytes,
      action: "Agents MUST read and follow the instructions in this file.",
    },
  }

  contextCache = {
    key: cacheKey,
    payload,
    expiresAt: Date.now() + CACHE_TTL_MS,
  }
  return payload
}

module.exports = {
  generate,
}
