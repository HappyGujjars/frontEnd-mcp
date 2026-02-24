const c = require('./config/constants'); console.log('TEST 1 constants ✅ PORT:', c.PORT, '| v:', c.MCP_VERSION, '| name:', c.MCP_NAME);
const p = require('./config/paths'); console.log('TEST 2 paths ✅ rulesDir:', p.rulesDir);
const m = require('./config/mcpPrinciples'); console.log('TEST 3 principles ✅ authorityLevels:', Object.keys(m.authorityLevels));
const rs = require('./services/rulesService'); const v = rs.getRuleVersions(); console.log('TEST 4 rulesService ✅ arch v' + v.architectureVersion);
const ps = require('./services/promptsService'); const pm = ps.getPromptMetadata(); console.log('TEST 5 promptsService ✅ file:', pm.filename, '| size:', pm.sizeBytes, 'bytes');
