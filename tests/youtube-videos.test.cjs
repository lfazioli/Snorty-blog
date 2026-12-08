const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { transpileModule, ModuleKind } = require('typescript');

function load() {
  const exports = {};
  const source = readFileSync('api/youtube/videos.ts', 'utf8');
  const code = transpileModule(source, { compilerOptions: { module: ModuleKind.CommonJS } }).outputText;
  new Function('exports', 'require', code)(exports, (name) => {
    throw new Error(`Unexpected dependency ${name}`);
  });
  return exports;
}

const feed = `<?xml version="1.0"?>
<feed>
  <entry>
    <yt:videoId>abcdefghijk</yt:videoId>
    <title>New &amp; improved &#39;headers&#39;</title>
    <link rel="alternate" href="https://www.youtube.com/watch?v=abcdefghijk"/>
    <published>2026-12-08T10:31:23+00:00</published>
  </entry>
  <entry>
    <yt:videoId>lmnopqrstuv</yt:videoId>
    <title><![CDATA[Nmap quick tip]]></title>
    <link rel="alternate" href="https://www.youtube.com/shorts/lmnopqrstuv"/>
    <published>2026-12-08T16:49:33+00:00</published>
  </entry>
  <entry>
    <yt:videoId>invalid</yt:videoId>
    <title>Bad feed item</title>
    <published>not-a-date</published>
  </entry>
</feed>`;

function response() {
  return {
    code: 200,
    headers: {},
    data: null,
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.code = code; return this; },
    json(data) { this.data = data; return this; },
  };
}

test('parses safe, playable videos from the public YouTube Atom feed', () => {
  const { parseYouTubeFeed } = load();
  assert.deepEqual(parseYouTubeFeed(feed), [
    {
      id: 'abcdefghijk',
      title: "New & improved 'headers'",
      publishedAt: '2026-12-08T10:31:23.000Z',
      url: 'https://www.youtube.com/watch?v=abcdefghijk',
      thumbnail: 'https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg',
      format: 'Video',
    },
    {
      id: 'lmnopqrstuv',
      title: 'Nmap quick tip',
      publishedAt: '2026-12-08T16:49:33.000Z',
      url: 'https://www.youtube.com/watch?v=lmnopqrstuv',
      thumbnail: 'https://i.ytimg.com/vi/lmnopqrstuv/hqdefault.jpg',
      format: 'Short',
    },
  ]);
});

test('only GET requests can access the public video feed', async () => {
  const { default: handler } = load();
  const res = response();
  await handler({ method: 'POST' }, res);
  assert.equal(res.code, 405);
  assert.equal(res.headers.Allow, 'GET');
});

test('serves videos from the channel feed with a short shared cache', async () => {
  const { default: handler } = load();
  const originalFetch = globalThis.fetch;
  let requestedUrl = '';
  globalThis.fetch = async (url) => {
    requestedUrl = String(url);
    return { ok: true, text: async () => feed };
  };
  try {
    const res = response();
    await handler({ method: 'GET' }, res);
    assert.equal(res.code, 200);
    assert.match(requestedUrl, /youtube\.com\/feeds\/videos\.xml\?channel_id=UC/);
    assert.equal(res.data.videos.length, 2);
    assert.match(res.headers['Cache-Control'], /s-maxage=900/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('reports upstream failures instead of returning an empty successful feed', async () => {
  const { default: handler } = load();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: false, status: 503, statusText: 'Unavailable' });
  try {
    const res = response();
    await handler({ method: 'GET' }, res);
    assert.equal(res.code, 502);
    assert.deepEqual(res.data, { error: 'Unable to load YouTube videos' });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
