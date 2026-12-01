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

test('uses the current Dev.to page cover when the API omits an article cover', async () => {
  const originalFetch = global.fetch;
  const articles = [
    {
      id: 1,
      title: 'Understanding DNS',
      description: 'DNS overview',
      cover_image: null,
      published_at: '2026-12-01T10:00:00Z',
      url: 'https://dev.to/lfazioli/understanding-dns',
      slug: 'understanding-dns',
    },
    {
      id: 2,
      title: 'Existing cover',
      description: 'Already has an image',
      cover_image: 'https://images.example.com/original.jpg',
      published_at: '2026-11-30T10:00:00Z',
      url: 'https://dev.to/lfazioli/existing-cover',
      slug: 'existing-cover',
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
    if (url.includes('/api/articles?')) {
      return mockResponse(articles);
    }
    if (url.includes('/feed/')) {
      return mockResponse('<rss><channel /></rss>');
    }
    if (url === 'https://dev.to/lfazioli/understanding-dns') {
      return mockResponse('<html><meta property="og:image" content="https://media2.dev.to/changed-cover.jpg"></html>');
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
    assert.equal(response.data.posts[0].image, 'https://media2.dev.to/changed-cover.jpg');
    assert.equal(response.data.posts[1].image, 'https://images.example.com/original.jpg');
    assert.equal(response.data.posts[0].url, 'https://dev.to/lfazioli/understanding-dns');
  } finally {
    global.fetch = originalFetch;
  }
});
