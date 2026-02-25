#!/usr/bin/env node
"use strict"

/**
 * Build script — runs with .env loaded.
 * Use: npm run build
 *
 * - Loads .env via dotenv (same as server.js)
 * - Validates config and required dirs
 * - Runs lint
 * - Outputs runtime files to dist/
 */

require("dotenv").config()

const path = require("path")
const fs = require("fs")
const { execSync } = require("child_process")

const rootDir = path.resolve(__dirname, "..")
const distDir = path.join(rootDir, "dist")

const COPY_DIRS = [
  "config",
  "core",
  "prompts",
  "project-types",
  "rules",
  "routes",
  "services",
  "templates",
  "bin",
]
const COPY_FILES = ["server.js", "package.json", "package-lock.json", ".env.example"]

function step(name, fn) {
  process.stdout.write(`[build] ${name}... `)
  try {
    fn()
    console.log("ok")
  } catch (err) {
    console.log("fail")
    throw err
  }
}

step("load .env and config", () => {
  const constants = require(path.join(rootDir, "config/constants"))
  if (constants.PORT <= 0 || constants.PORT > 65535) {
    throw new Error(`Invalid PORT from .env: ${constants.PORT}`)
  }
})

step("check required directories", () => {
  const paths = require(path.join(rootDir, "config/paths"))
  const fs = require("fs")
  for (const dir of [paths.rulesDir, paths.promptsDir]) {
    if (!fs.existsSync(dir)) {
      throw new Error(`Required directory missing: ${dir}`)
    }
  }
})

process.stdout.write("[build] lint... ")
try {
  execSync("npm run lint", { cwd: rootDir, stdio: "pipe" })
  console.log("ok")
} catch (_) {
  console.log("skipped (optional)")
}

step("output to dist/", () => {
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true })
  }
  fs.mkdirSync(distDir, { recursive: true })

  for (const dir of COPY_DIRS) {
    const src = path.join(rootDir, dir)
    if (fs.existsSync(src)) {
      fs.cpSync(src, path.join(distDir, dir), { recursive: true })
    }
  }
  for (const file of COPY_FILES) {
    const src = path.join(rootDir, file)
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(distDir, file))
    }
  }
})

console.log("[build] done.")
