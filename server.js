"use strict"

const express = require("express")
const cors = require("cors")
const rulesService = require("./services/rulesService")

const app = express()
const PORT = 4000

// ---------------------------------------------------------------------------
// Bootstrap — verify rules load cleanly at startup.
// If rules are broken, we want a loud crash here rather than a silent failure
// when the first API consumer asks for context.
// ---------------------------------------------------------------------------

const ruleVersions = rulesService.getRuleVersions()
console.log(
  `[MCP] Rules loaded — architecture v${ruleVersions.architectureVersion} | package-policies v${ruleVersions.packagePoliciesVersion}`,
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
  res.status(200).send("MCP Running")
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
  console.log(`[MCP] Server running at http://localhost:${PORT}`)
  console.log(`[MCP] Health check: http://localhost:${PORT}/health`)
})
