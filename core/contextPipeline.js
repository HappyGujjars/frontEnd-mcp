"use strict"

const constants = require("../config/constants")
const rulesService = require("../services/rulesService")
const promptsService = require("../services/promptsService")
const workspaceService = require("../services/workspaceService")
const templatesService = require("../services/templatesService")
const projectTypeDetector = require("../services/projectTypeDetector")

// ---------------------------------------------------------------------------
// contextPipeline — Core Assembly Engine
//
// Responsibilities:
//   - Gather data from all autonomous services
//   - Assemble the canonical `McpContext` JSON payload
//   - Provide a clean `.generate()` function for HTTP routes and CLI tools
// ---------------------------------------------------------------------------

/**
 * Builds and returns the structured context payload.
 * Conforms entirely to the schema defined in `core/CONTEXT_SCHEMA.md`.
 *
 * @returns {object} The complete context schema
 */
function generate() {
  const projectType = projectTypeDetector.getCurrentProjectType()

  const workspaceMeta = workspaceService.getWorkspaceMeta()
  const ruleVersions = rulesService.getRuleVersions(
    projectType,
    workspaceMeta.path,
  )
  const promptMeta = promptsService.getPromptMetadata()

  const filteredTemplates = templatesService.getAllTemplates(projectType)

  return {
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
      architecture: rulesService.getArchitectureRules(
        projectType,
        workspaceMeta.path,
      ),
      packagePolicies: rulesService.getPackagePolicies(
        projectType,
        workspaceMeta.path,
      ),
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
}

module.exports = {
  generate,
}
