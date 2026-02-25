const express = require("express")
const constants = require("../config/constants")
const contextPipeline = require("../core/contextPipeline")
const templatesService = require("../services/templatesService")
const rulesService = require("../services/rulesService")
const projectTypeDetector = require("../services/projectTypeDetector")
const workspaceService = require("../services/workspaceService")

const router = express.Router()

// Health check
router.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "MCP Running",
    version: constants.MCP_VERSION,
    name: constants.MCP_NAME,
  })
})

// Auto-context endpoint
// Provides a unified JSON payload containing rules and prompt metadata.
router.get("/auto-context", (req, res) => {
  const payload = contextPipeline.generate()
  res.status(200).json(payload)
})

// ---------------------------------------------------------------------------
// Rules API (Week 5, Day 5)
// ---------------------------------------------------------------------------

router.get("/rules", (req, res) => {
  const projectType = projectTypeDetector.getCurrentProjectType()
  const workspacePath = workspaceService.getWorkspaceMeta().path || null
  const rules = rulesService.getRules(projectType, workspacePath)
  res.status(200).json({ version: constants.MCP_VERSION, ...rules })
})

// ---------------------------------------------------------------------------
// Template API Endpoints (Week 3, Day 3)
// ---------------------------------------------------------------------------

// List all templates (lightweight)
router.get("/templates", (req, res) => {
  const templates = templatesService.getAllTemplates()
  res.status(200).json({ version: constants.MCP_VERSION, templates })
})

// Fetch single template definition by ID
router.get("/templates/:id", (req, res) => {
  const templateId = req.params.id
  const templateObj = templatesService.getTemplateById(templateId)

  if (!templateObj) {
    return res
      .status(404)
      .json({ version: constants.MCP_VERSION, error: `Template '${templateId}' not found.` })
  }

  res.status(200).json({ version: constants.MCP_VERSION, ...templateObj })
})

module.exports = router
