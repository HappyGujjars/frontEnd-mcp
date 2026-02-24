const express = require("express")
const cors = require("cors")

const app = express()
const PORT = 4000

// Middleware
app.use(cors())
app.use(express.json())

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).send("MCP Running")
})

// Start server
app.listen(PORT, () => {
  console.log(`MCP Server running at http://localhost:${PORT}`)
  console.log(`Health check: http://localhost:${PORT}/health`)
})
