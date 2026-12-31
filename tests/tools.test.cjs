const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { transpileModule, ModuleKind } = require('typescript');
function load(file, dependencies) {
  dependencies = { './publication.js': loadPublication(), ...dependencies };
  const code = transpileModule(readFileSync(file, 'utf8'), { compilerOptions: { module: ModuleKind.CommonJS } }).outputText;
  const result = { exports: {} };
  new Function('require', 'module', 'exports', code)((name) => {
    if (!(name in dependencies)) throw new Error(`Unexpected dependency ${name}`);
    return dependencies[name];
  }, result, result.exports);
  return result.exports;
}
function loadPublication() {
  const exports = {};
  new Function('exports', transpileModule(readFileSync('server/publication.ts', 'utf8'), { compilerOptions: { module: ModuleKind.CommonJS } }).outputText)(exports);
  return exports;
}
const valid = { name: ' Example ', category: 'OSINT', description: 'Description', howTo: 'Instructions', href: 'https://example.com', image: '', badge: '', published: false };
const helpers = load('server/tools.ts', { './db.js': {}, './tool-seed.js': {} });
test('validation trims text and preserves draft status', () => {
  const values = helpers.validateTool(valid);
  assert.equal(values[0], 'Example'); assert.equal(values[7], false);
});
test('validation rejects unsafe URLs, malformed fields and oversized content', () => {
  for (const patch of [{ href: 'javascript:alert(1)' }, { image: '//evil.test/img' }, { image: 'data:text/html,test' }, { name: ' ' }, { category: {} }, { published: 'false' }, { description: 'x'.repeat(2001) }]) {
    assert.throws(() => helpers.validateTool({ ...valid, ...patch }));
  }
  assert.doesNotThrow(() => helpers.validateTool({ ...valid, image: '/tools/crt.png' }));
});
function setup(role, rows = []) {
  const calls = [];
  const handler = load('api/tools.ts', {
    '../server/db.js': { pool: { query: async (...args) => { calls.push(args); return { rows, rowCount: rows.length }; } } },
    '../server/auth.js': {
      getSessionFromRequest: () => role ? { role } : null,
      requireAdmin: (_req, res) => role === 'admin' ? { role } : (res.status(role ? 403 : 401).json({ error: 'Forbidden' }), null),
    },
    '../server/tools.js': { ensureTools: async () => {}, validateTool: helpers.validateTool },
  }).default;
  const res = { code: 200, data: null, setHeader() {}, status(code) { this.code = code; return this; }, json(data) { this.data = data; return this; } };
  return { handler, res, calls };
}
test('all writes require admin before database access', async () => {
  for (const role of [null, 'reader']) for (const method of ['POST', 'PUT', 'DELETE']) {
    const { handler, res, calls } = setup(role);
    await handler({ method, query: { id: '1' }, body: valid }, res);
    assert.equal(res.code, role ? 403 : 401); assert.equal(calls.length, 0);
  }
});
test('public queries enforce published status, admin queries allow drafts', async () => {
  for (const role of [null, 'reader', 'admin']) {
    const { handler, res, calls } = setup(role);
    await handler({ method: 'GET', query: {} }, res);
    assert.equal(res.code, 200);
    assert.match(calls[0][0], /published = true/);
    assert.equal(calls[0][1][0], role === 'admin');
  }
});
test('create and update retain all fields with parameterized queries', async () => {
  for (const method of ['POST', 'PUT']) {
    const { handler, res, calls } = setup('admin', [{ id: 1, ...valid }]);
    await handler({ method, query: method === 'PUT' ? { id: '1' } : {}, body: valid }, res);
    assert.equal(res.code, method === 'POST' ? 201 : 200);
    assert.equal(calls[0][1][0], 'Example'); assert.equal(calls[0][1][7], false);
  }
});
test('missing tools and malformed IDs return errors', async () => {
  for (const method of ['GET', 'PUT', 'DELETE']) {
    const { handler, res } = setup('admin');
    await handler({ method, query: { id: '999' }, body: valid }, res);
    assert.equal(res.code, 404);
    await handler({ method, query: { id: '1 OR 1=1' }, body: valid }, res);
    assert.equal(res.code, 400);
  }
});
test('delete removes the requested tool', async () => {
  const { handler, res, calls } = setup('admin', [{ id: 7 }]);
  await handler({ method: 'DELETE', query: { id: '7' } }, res);
  assert.equal(res.code, 200); assert.match(calls[0][0], /DELETE FROM tools/); assert.deepEqual(calls[0][1], ['7']);
});
test('tool migrations add the curated tools once without duplicating existing entries', async () => {
  const applied = new Set(), inserted = [], imageUpdates = [], categoryUpdates = [];
  const client = { release() {}, async query(sql, params = []) {
    const migrationName = params[0];
    if (sql.startsWith('SELECT name')) return { rowCount: applied.has(migrationName) ? 1 : 0 };
    if (sql.startsWith('INSERT INTO tools ')) inserted.push(params[0]);
    if (sql.startsWith('UPDATE tools SET image')) imageUpdates.push(params);
    if (sql.startsWith('UPDATE tools SET category')) categoryUpdates.push(params);
    if (sql.startsWith('INSERT INTO tool_migrations')) applied.add(migrationName);
    return { rowCount: 0 };
  } };
  const seeds = load('server/tool-seed.ts', {});
  const dependencies = { './db.js': { pool: { connect: async () => client } }, './tool-seed.js': { initialTools: [valid], additionalTools: seeds.additionalTools, latestTools: seeds.latestTools, kaliTools: seeds.kaliTools, blueTeamTools: seeds.blueTeamTools, professionalTools: seeds.professionalTools, platformTools: seeds.platformTools, defensiveTools: seeds.defensiveTools, applicationSecurityTools: seeds.applicationSecurityTools } };
  await load('server/tools.ts', dependencies).ensureTools();
  await load('server/tools.ts', dependencies).ensureTools();
  assert.equal(inserted.length, 1 + seeds.additionalTools.length + seeds.latestTools.length + seeds.kaliTools.length + seeds.blueTeamTools.length + seeds.professionalTools.length + seeds.platformTools.length + seeds.defensiveTools.length + seeds.applicationSecurityTools.length);
  assert.deepEqual(imageUpdates, [
    ['/tools/burp-suite.jpg', 'https://portswigger.net/burp/communitydownload'],
    ...seeds.platformTools.map((tool) => [tool.image, tool.href]),
    ...seeds.professionalTools.map((tool) => [tool.image, tool.href]),
  ]);
  assert.deepEqual(categoryUpdates, [['macOS network security', 'https://netfox.app/']]);
  assert.equal(seeds.initialTools[0].category, 'macOS network security');
  for (const tool of seeds.kaliTools) {
    assert.ok(inserted.includes(tool.name));
    assert.equal(tool.badge, 'Kali Linux');
    assert.ok(tool.image.startsWith('/tools/'));
    assert.doesNotThrow(() => readFileSync(`public${tool.image}`));
  }
  for (const tool of seeds.blueTeamTools) {
    assert.ok(inserted.includes(tool.name));
    assert.equal(tool.badge, 'Open source');
    assert.ok(tool.image.startsWith('/tools/'));
    assert.doesNotThrow(() => readFileSync(`public${tool.image}`));
  }
  for (const tool of seeds.professionalTools) {
    assert.ok(inserted.includes(tool.name));
    assert.ok(tool.image.startsWith('/tools/'));
    assert.doesNotThrow(() => readFileSync(`public${tool.image}`));
  }
  for (const tool of seeds.platformTools) {
    assert.ok(inserted.includes(tool.name));
    assert.match(tool.href, /^https:\/\//);
    assert.ok(tool.badge);
    assert.ok(tool.image.startsWith('/tools/'));
    assert.doesNotThrow(() => readFileSync(`public${tool.image}`));
  }
  for (const tool of seeds.defensiveTools) {
    assert.ok(inserted.includes(tool.name));
    assert.match(tool.href, /^https:\/\//);
    assert.ok(tool.badge);
    assert.ok(tool.image.startsWith('/tools/'));
    assert.doesNotThrow(() => readFileSync(`public${tool.image}`));
  }
  for (const tool of seeds.applicationSecurityTools) {
    assert.ok(inserted.includes(tool.name));
    assert.match(tool.href, /^https:\/\//);
    assert.ok(tool.badge);
    assert.ok(tool.image.startsWith('/tools/'));
    assert.doesNotThrow(() => readFileSync(`public${tool.image}`));
  }
  assert.equal(applied.size, 13);
});
