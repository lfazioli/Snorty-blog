const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { transpileModule, ModuleKind } = require('typescript');

const code = transpileModule(readFileSync('api/devto/posts.ts', 'utf8'), {
  compilerOptions: { module: ModuleKind.CommonJS, target: 9 },
}).outputText;
const loaded = { exports: {} };
new Function('require', 'module', 'exports', code)(
  () => { throw new Error('Unexpected dependency'); },
  loaded,
  loaded.exports,
);

test('returns DEV-provided article covers without fetching individual article pages', async () => {
  const originalFetch = global.fetch;
  const requests = [];
  const articles = [
    {
      id: 1,
      title: 'Understanding DNS',
      cover_image: 'https://media2.dev.to/dns-cover-edited-by-author.jpg',
      published_at: '2026-12-01T10:00:00Z',
      url: 'https://dev.to/lfazioli/understanding-dns',
    },
    {
      id: 2,
      title: 'Existing cover',
      cover_image: 'https://images.example.com/original.jpg',
      published_at: '2026-11-30T10:00:00Z',
      url: 'https://dev.to/lfazioli/existing-cover',
    },
    {
      id: 3,
      title: 'Untrusted URL',
      published_at: '2026-11-29T10:00:00Z',
      url: 'https://example.com/copied-post',
      slug: 'copied-post',
    },
  ];

  const mockResponse = (body) => ({
    ok: true,
    status: 200,
    statusText: 'OK',
    json: async () => body,
    text: async () => body,
  });

  global.fetch = async (input) => {
    const url = String(input);
    requests.push(url);
    if (url.includes('/api/articles?')) {
      return mockResponse(articles);
    }
    if (url.includes('/feed/')) {
      return mockResponse('<rss><channel /></rss>');
    }
    throw new Error(`Unexpected URL: ${url}`);
  };

  try {
    const response = {
      code: 200,
      data: null,
      setHeader() {},
      status(code) { this.code = code; return this; },
      json(data) { this.data = data; return this; },
    };

    await loaded.exports.default({ method: 'GET' }, response);

    assert.equal(response.code, 200);
    assert.equal(response.data.posts.length, 2, JSON.stringify(response.data));
    assert.deepEqual(response.data.posts[0], {
      id: 1,
      title: 'Understanding DNS',
      image: 'https://media2.dev.to/dns-cover-edited-by-author.jpg',
      published_at: '2026-12-01T10:00:00Z',
      url: 'https://dev.to/lfazioli/understanding-dns',
    });
    assert.equal(response.data.posts[1].image, 'https://images.example.com/original.jpg');
    assert.equal(response.data.posts[0].url, 'https://dev.to/lfazioli/understanding-dns');
    assert.equal(requests.length, 2, 'only the DEV API and RSS feed should be fetched');
  } finally {
    global.fetch = originalFetch;
  }
});
