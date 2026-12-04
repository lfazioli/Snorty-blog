const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { transpileModule, ModuleKind, ScriptTarget } = require('typescript');

function load(file, dependencies = {}) {
  const exports = {};
  const code = transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ModuleKind.CommonJS, target: ScriptTarget.ES2022 },
  }).outputText;
  new Function('exports', 'require', code)(exports, (name) => {
    if (!(name in dependencies)) throw new Error(`Missing dependency ${name}`);
    return dependencies[name];
  });
  return exports;
}

test('RSS fallback includes the opening paragraph as a plain-text excerpt', async () => {
  const articleUrl = 'https://dev.to/lfazioli/example-article';
  const rss = `<rss><channel><item>
    <title>Example article</title>
    <link>${articleUrl}</link>
    <pubDate>Fri, 04 Dec 2026 08:00:00 GMT</pubDate>
    <description>&lt;h1&gt;Example article&lt;/h1&gt;&lt;p&gt;The opening paragraph &amp; its details.&lt;/p&gt;&lt;p&gt;A later paragraph.&lt;/p&gt;</description>
  </item></channel></rss>`;
  const originalFetch = global.fetch;
  const requests = [];
  global.fetch = async (input) => {
    const url = String(input);
    requests.push(url);
    if (url.includes('/api/articles?')) {
      return { ok: true, json: async () => [] };
    }
    if (url.includes('/feed/')) {
      return { ok: true, text: async () => rss };
    }
    return { ok: true, text: async () => '<html></html>' };
  };

  try {
    const handler = load('api/devto/posts.ts', {}).default;
    const res = {
      headers: {},
      setHeader(key, value) { this.headers[key] = value; },
      status(code) { this.code = code; return this; },
      json(body) { this.body = body; return this; },
    };
    await handler({ method: 'GET' }, res);

    assert.equal(res.code, 200);
    assert.ok(res.body.posts[0], `${JSON.stringify(res.body)}; requests: ${requests.join(', ')}`);
    assert.equal(res.body.posts[0].excerpt, 'The opening paragraph & its details.');
  } finally {
    global.fetch = originalFetch;
  }
});
