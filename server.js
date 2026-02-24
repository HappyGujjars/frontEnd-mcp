"use strict"

const express = require("express")
const cors = require("cors")
const constants = require("./config/constants")
const rulesService = require("./services/rulesService")
const promptsService = require("./services/promptsService")

const app = express()
const PORT = constants.PORT

// ---------------------------------------------------------------------------
// Bootstrap — verify all services load cleanly at startup.
// Broken rules or a missing prompt file = loud crash here, not a silent
// failure when the first API consumer asks for context.
// ---------------------------------------------------------------------------

const ruleVersions = rulesService.getRuleVersions()
const promptMeta = promptsService.getPromptMetadata()

console.log(`[MCP] ${constants.MCP_NAME} v${constants.MCP_VERSION} starting...`)
console.log(
  `[MCP] Rules loaded     — architecture v${ruleVersions.architectureVersion} | package-policies v${ruleVersions.packagePoliciesVersion}`,
)
console.log(
  `[MCP] Prompt loaded    — ${promptMeta.filename} (${promptMeta.sizeBytes} bytes)`,
)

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
// GET /auto-context  → Week 1 Day 5  (wires rulesService + promptsService)
// GET /rules         → Week 5        (full rules payload)
// GET /templates     → Week 3
// GET /templates/:id → Week 3

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`[MCP] Server running at http://${constants.HOST}:${PORT}`)
  console.log(`[MCP] Health check:   http://${constants.HOST}:${PORT}/health`)
})
