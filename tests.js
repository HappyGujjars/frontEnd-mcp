const c = require("./config/constants")
console.log(
  "TEST 1 constants ✅ PORT:",
  c.PORT,
  "| v:",
  c.MCP_VERSION,
  "| name:",
  c.MCP_NAME,
)
const p = require("./config/paths")
console.log("TEST 2 paths ✅ rulesDir:", p.rulesDir)
const m = require("./config/mcpPrinciples")
console.log(
  "TEST 3 principles ✅ authorityLevels:",
  Object.keys(m.authorityLevels),
)
const rs = require("./services/rulesService")
const v = rs.getRuleVersions()
console.log("TEST 4 rulesService ✅ arch v" + v.architectureVersion)
const ps = require("./services/promptsService")
const pm = ps.getPromptMetadata()
console.log(
  "TEST 5 promptsService ✅ file:",
  pm.filename,
  "| size:",
  pm.sizeBytes,
  "bytes",
)
const ts = require("./services/templatesService")
ts.init()
const tplCount = ts.getAllTemplates().length
console.log("TEST 6 templatesService ✅ loaded templates:", tplCount)

// Day 4 Unit Tests for templatesService
const templates = ts.getAllTemplates()
if (templates.length > 0) {
  const firstId = templates[0].id
  const fullTemplate = ts.getTemplateById(firstId)
  if (fullTemplate && fullTemplate.id === firstId && fullTemplate.template) {
    console.log(
      `TEST 7 getTemplateById ✅ successfully fetched '${firstId}' payload`,
    )
  } else {
    console.error(
      `TEST 7 getTemplateById ❌ failed to fetch '${firstId}' payload`,
    )
    process.exit(1)
  }
}

// Edge case: template not found
const missingTemplate = ts.getTemplateById("this-id-does-not-exist")
if (missingTemplate === null) {
  console.log(
    "TEST 8 missing template ✅ correctly returned null for invalid ID",
  )
} else {
  console.error("TEST 8 missing template ❌ failed to return null")
  process.exit(1)
}

// We need to initialize the detector before the pipeline generates context
const ptd = require("./services/projectTypeDetector")
ptd.init()

// Day 5 Unit Test for contextPipeline
const cp = require("./core/contextPipeline")
const ctx = cp.generate()
// We expect templates count to match the current filtered projectType payload
const expectedTplCount = ts.getAllTemplates(ptd.getCurrentProjectType()).length

if (
  ctx.templates &&
  ctx.templates.availableCount === expectedTplCount &&
  Array.isArray(ctx.templates.list)
) {
  console.log(
    "TEST 9 contextPipeline ✅ templates successfully injected into auto-context",
  )
} else {
  console.error("TEST 9 contextPipeline ❌ templates missing from auto-context")
  process.exit(1)
}

// Week 4, Day 1 Unit Test
const pr = require("./services/packageReader")
const mockPath = __dirname // Test by reading our own package.json
const pkgMeta = pr.getPackageIntelligence(mockPath)

if (pkgMeta.isAvailable && pkgMeta.payload && pkgMeta.payload.dependencies) {
  console.log(
    "TEST 10 packageReader ✅ correctly parsed package.json dependencies",
  )
} else {
  console.error("TEST 10 packageReader ❌ failed to parse package.json")
  process.exit(1)
}

const emptyMeta = pr.getPackageIntelligence("/tmp/fake-dir-that-does-not-exist")
if (!emptyMeta.isAvailable && emptyMeta.payload === null) {
  console.log(
    "TEST 11 packageReader ✅ gracefully handled missing package.json",
  )
} else {
  console.error("TEST 11 packageReader ❌ crashed or failed to fail safely")
  process.exit(1)
}

// Week 4, Day 2 Unit Test (Framework Detection Engine)
// We test against our own directory. Since frontend_mcp does not have 'react' in its package.json,
// it should safely fallback to UNKNOWN.
const fakeProjectResult = ptd.detect(__dirname)
if (fakeProjectResult === c.PROJECT_TYPES.UNKNOWN) {
  console.log(
    "TEST 12 projectTypeDetector ✅ smoothly fell back to 'unknown' for non-react project",
  )
} else {
  console.error("TEST 12 projectTypeDetector ❌ failed fallback handling")
  process.exit(1)
}
