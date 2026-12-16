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

test('DEV publishing keeps article ownership on DEV and offers canonical cleanup for existing articles', () => {
  const calendar = JSON.parse(readFileSync('devto/calendar.json', 'utf8'));
  const publisher = readFileSync('scripts/publish-devto.mjs', 'utf8');
  const workflow = readFileSync('.github/workflows/publish-devto.yml', 'utf8');
  assert.ok(calendar.length > 0);
  assert.ok(calendar.every((article) => !('canonical_url' in article) && !('source_url' in article)));
  assert.doesNotMatch(publisher, /canonical_url:\s*JSON\.stringify\(entry\.canonical_url\)/);
  assert.doesNotMatch(publisher, /Originally published by Lorenzo Fazioli at \[Snorty\]/);
  assert.match(publisher, /REMOVE_DEV_CANONICALS/);
  assert.match(publisher, /removeCanonicalFromFrontMatter/);
  assert.match(publisher, /entry\.body_file/);
  assert.match(workflow, /remove_canonicals/);
});

test('December 17–27 contains ten long-form articles and leaves Christmas free', () => {
  const calendar = JSON.parse(readFileSync('devto/calendar.json', 'utf8'));
  const scheduled = calendar.filter((article) => (
    article.date >= '2026-12-17' && article.date <= '2026-12-27'
  ));
  const expectedDates = [
    '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21',
    '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-26', '2026-12-27',
  ];

  assert.deepEqual(scheduled.map((article) => article.date), expectedDates);
  for (const [index, article] of scheduled.entries()) {
    assert.ok(article.body_file, `${article.title} must have a body file`);
    const body = readFileSync(article.body_file, 'utf8');
    assert.ok(body.trim().split(/\s+/).length > 800, `${article.title} should be long-form`);
    assert.ok(body.startsWith(`# ${article.title}\n`), `${article.title} heading should match its schedule`);
    assert.ok(article.tags.length > 0);
    const coverPath = `public/devto-covers/${28 + index}.jpg`;
    assert.doesNotThrow(() => readFileSync(coverPath));
    assert.equal(article.cover_image, `https://www.snorty.space/devto-covers/${28 + index}.jpg`);
  }
});

test('canonical cleanup removes only the canonical_url front matter entry', async () => {
  const { removeCanonicalFromFrontMatter } = await import('../scripts/devto-frontmatter.mjs');
  const markdown = [
    '---',
    'title: Example',
    'canonical_url: "https://www.snorty.space/posts/example"',
    'tags: test',
    '---',
    '# Example',
    'canonical_url: keep this body text',
  ].join('\n');

  assert.equal(
    removeCanonicalFromFrontMatter(markdown),
    [
      '---',
      'title: Example',
      'tags: test',
      '---',
      '# Example',
      'canonical_url: keep this body text',
    ].join('\n'),
  );
  assert.equal(removeCanonicalFromFrontMatter('# No front matter'), '# No front matter');
});

test('RSS fallback finds the current DEV article cover on the article page', async () => {
  const articleUrl = 'https://dev.to/lfazioli/example-article';
  const coverUrl = 'https://media.dev.to/current-article-cover.jpg';
  const rss = `<rss><channel><item>
    <title>Example article</title>
    <link>${articleUrl}</link>
    <pubDate>Fri, 04 Dec 2026 08:00:00 GMT</pubDate>
    <description>&lt;h1&gt;Example article&lt;/h1&gt;&lt;p&gt;The opening paragraph &amp; its details.&lt;/p&gt;&lt;p&gt;A later paragraph.&lt;/p&gt;</description>
  </item><item>
    <title>Untrusted URL</title>
    <link>https://example.com/copied-post</link>
    <pubDate>Fri, 04 Dec 2026 08:00:00 GMT</pubDate>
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
    if (url === articleUrl) {
      return { ok: true, text: async () => `<html><meta property="og:image" content="${coverUrl}"></html>` };
    }
    throw new Error(`Unexpected URL: ${url}`);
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
    assert.deepEqual(res.body.posts, [{
      id: -1,
      title: 'Example article',
      image: coverUrl,
      published_at: '2026-12-04T08:00:00.000Z',
      url: articleUrl,
    }]);
    assert.equal(requests.length, 3);
    assert.ok(requests.includes(articleUrl));
  } finally {
    global.fetch = originalFetch;
  }
});
