"use strict"

const express = require("express")
const cors = require("cors")
const constants = require("./config/constants")
const rulesService = require("./services/rulesService")
const promptsService = require("./services/promptsService")
const workspaceService = require("./services/workspaceService")
const templatesService = require("./services/templatesService")
const contextPipeline = require("./core/contextPipeline")

const app = express()
const PORT = constants.PORT

// ---------------------------------------------------------------------------
// Parse Workspace Argument
// ---------------------------------------------------------------------------
// Provide path via CLI arg or ENV
const args = process.argv.slice(2)
let targetWorkspace = process.env.WORKSPACE_PATH || null
const workspaceArg = args.find((a) => a.startsWith("--workspace="))
if (workspaceArg) {
  targetWorkspace = workspaceArg.split("=")[1]
}
workspaceService.init(targetWorkspace)

// ---------------------------------------------------------------------------
// Bootstrap — verify all services load cleanly at startup.
// Broken rules or a missing prompt file = loud crash here, not a silent
// failure when the first API consumer asks for context.
// ---------------------------------------------------------------------------

const fs = require("fs")
const paths = require("./config/paths")

// 1. Verify critical directories exist
const requiredDirs = [paths.rulesDir, paths.promptsDir]
for (const dir of requiredDirs) {
  if (!fs.existsSync(dir)) {
    console.warn(`[MCP WARNING] Required directory missing: ${dir}`)
    console.warn(
      `[MCP WARNING] The server may crash if required files are missing.`,
    )
  }
}

// 2. Load services
const ruleVersions = rulesService.getRuleVersions()
const promptMeta = promptsService.getPromptMetadata()

console.log(`[MCP] ${constants.MCP_NAME} v${constants.MCP_VERSION} starting...`)
console.log(
  `[MCP] Rules loaded     — architecture v${ruleVersions.architectureVersion} | package-policies v${ruleVersions.packagePoliciesVersion}`,
)
console.log(
  `[MCP] Prompt loaded    — ${promptMeta.filename} (${promptMeta.sizeBytes} bytes)`,
)

templatesService.init()

// Load Intelligence Engine
const projectTypeDetector = require("./services/projectTypeDetector")
projectTypeDetector.init()
if (workspaceService.getWorkspaceMeta().isConfigured) {
  const detectedType = projectTypeDetector.detect(
    workspaceService.getWorkspaceMeta().path,
  )
  console.log(`[MCP] Detected project type: ${detectedType}`)
}

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

app.use(cors())
app.use(express.json())

// ---------------------------------------------------------------------------
// Routes
//
// Current: routes are defined inline for the Week 1 MVP.
// Future (Week 2+): each route group will be extracted into routes/ modules
// and registered here like:
//   const contextRoutes   = require("./routes/context")
//   const rulesRoutes     = require("./routes/rules")
//   const templatesRoutes = require("./routes/templates")
//   app.use("/", contextRoutes)
//   app.use("/", rulesRoutes)
//   app.use("/", templatesRoutes)
// ---------------------------------------------------------------------------

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "MCP Running",
    version: constants.MCP_VERSION,
    name: constants.MCP_NAME,
  })
})

// ---------------------------------------------------------------------------
// Future routes (stubs — implemented in later weeks)
// ---------------------------------------------------------------------------
// Auto-context endpoint (Week 1 Day 5)
// Provides a unified JSON payload containing rules and prompt metadata.
app.get("/auto-context", (req, res) => {
  const payload = contextPipeline.generate()
  res.status(200).json(payload)
})

// GET /rules         → Week 5        (full rules payload)

// ---------------------------------------------------------------------------
// Template API Endpoints (Week 3, Day 3)
// ---------------------------------------------------------------------------

// List all templates (lightweight)
app.get("/templates", (req, res) => {
  const templates = templatesService.getAllTemplates()
  res.status(200).json({ templates })
})

// Fetch single template definition by ID
app.get("/templates/:id", (req, res) => {
  const templateId = req.params.id
  const templateObj = templatesService.getTemplateById(templateId)

  if (!templateObj) {
    return res
      .status(404)
      .json({ error: `Template '${templateId}' not found.` })
  }

  res.status(200).json(templateObj)
})

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`[MCP] Server running at http://${constants.HOST}:${PORT}`)
  console.log(`[MCP] Health check:   http://${constants.HOST}:${PORT}/health`)
})
