"use strict"

// ---------------------------------------------------------------------------
// config/constants.js — App-wide constants
//
// Single source of truth for all fixed values used across the MCP server.
// Never import PORT or VERSION directly in server.js or services — always
// import from here so changes propagate everywhere automatically.
// ---------------------------------------------------------------------------

const constants = {
  // Server — values are read from process.env so they can be set in .env
  PORT: parseInt(process.env.PORT, 10) || 4000,
  HOST: process.env.HOST || "localhost",
  MCP_VERSION: "0.1.0",

  // Environment
  NODE_ENV: process.env.NODE_ENV || "development",
  IS_DEV: (process.env.NODE_ENV || "development") === "development",

  // MCP identity
  MCP_NAME: "Frontend MCP",
  MCP_DESCRIPTION:
    "Local MCP server — central AI engineering brain for frontend development workflows",

  // API
  API_PREFIX: "", // No prefix for now. Future: "/api/v1"

  // Intelligence Enums
  PROJECT_TYPES: {
    REACT: "react",
    NEXT: "next",
    VITE: "vite",
    UNKNOWN: "unknown",
  },
}

module.exports = constants
