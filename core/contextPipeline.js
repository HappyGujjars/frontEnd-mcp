"use strict"

const constants = require("../config/constants")
const rulesService = require("../services/rulesService")
const promptsService = require("../services/promptsService")
const workspaceService = require("../services/workspaceService")
const templatesService = require("../services/templatesService")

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
  const ruleVersions = rulesService.getRuleVersions()
  const promptMeta = promptsService.getPromptMetadata()
  const workspaceMeta = workspaceService.getWorkspaceMeta()

  return {
    _meta: {
      version: constants.MCP_VERSION,
      generatedAt: new Date().toISOString(),
    },
    project: {
      type: "react", // Static for Week 1/2 MVP (made dynamic in Week 4)
      status: "static",
      workspace: workspaceMeta,
    },
    rules: {
      versions: ruleVersions,
      architecture: rulesService.getArchitectureRules(),
      packagePolicies: rulesService.getPackagePolicies(),
    },
    templates: {
      action:
        "Agents MUST use available templates via GET /templates/:id to scaffold logic.",
      availableCount: templatesService.getAllTemplates().length,
      list: templatesService.getAllTemplates(),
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
