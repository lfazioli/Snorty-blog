import { readFile } from "node:fs/promises";
import { removeCanonicalFromFrontMatter } from "./devto-frontmatter.mjs";

const apiKey = process.env.DEV_API_KEY;
if (!apiKey) throw new Error("DEV_API_KEY is not configured");

const publishDate = process.env.DEV_PUBLISH_DATE
  || new Date().toISOString().slice(0, 10);

async function devRequest(endpoint, options = {}) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(`https://dev.to/api${endpoint}`, {
      ...options,
      headers: {
        "api-key": apiKey,
        "content-type": "application/json",
        ...(options.headers ?? {}),
      },
    });

    if (response.status !== 429) {
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`DEV API ${response.status}: ${text}`);
      }
      return response.status === 204 ? null : response.json();
    }

    const delayMs = 30_000 * (attempt + 1);
    console.log(`RATE_LIMITED: retrying in ${delayMs / 1000}s`);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  throw new Error("DEV API 429: retries exhausted");
}

const calendar = JSON.parse(await readFile("devto/calendar.json", "utf8"));
const removeCanonicals = process.env.REMOVE_DEV_CANONICALS === "true";
const due = calendar.filter((entry) => entry.date === publishDate);
const existing = due.length || removeCanonicals
  ? await devRequest("/articles/me/all?per_page=100")
    .catch(() => devRequest("/articles/me?per_page=100"))
  : [];

if (removeCanonicals) {
  const articlesWithCanonical = existing.filter((article) => (
    article.published
    && (article.canonical_url?.startsWith("https://www.snorty.space/")
      || article.canonical_url?.startsWith("https://snorty.space/"))
  ));
  for (const article of articlesWithCanonical) {
    const details = await devRequest(`/articles/${article.id}`);
    if (typeof details.body_markdown !== "string") {
      throw new Error(`DEV API did not return body_markdown for article ${article.id}`);
    }

    await devRequest(`/articles/${article.id}`, {
      method: "PUT",
      body: JSON.stringify({
        article: {
          canonical_url: "",
          body_markdown: removeCanonicalFromFrontMatter(details.body_markdown),
        },
      }),
    });
    console.log(`CANONICAL_REMOVED: ${article.title}`);
  }
  console.log(`DEV canonical cleanup complete: ${articlesWithCanonical.length} article(s).`);
  process.exit(0);
}

if (!due.length) {
  console.log(`NO_PUBLICATIONS: ${publishDate}`);
  process.exit(0);
}

const existingByTitle = new Map(existing.map((article) => [article.title, article]));

let published = 0;
for (const entry of due) {
  const existingArticle = existingByTitle.get(entry.title);
  if (existingArticle?.published) {
    console.log(`SKIP: ${entry.title}`);
    continue;
  }

  const calendarIndex = calendar.findIndex((item) => item.title === entry.title) + 1;
  const coverImage = `https://www.snorty.space/devto-covers/${String(calendarIndex).padStart(2, "0")}.jpg`;
  const articleBody = entry.body_file
    ? await readFile(entry.body_file, "utf8")
    : entry.body_markdown;
  if (typeof articleBody !== "string" || !articleBody.trim()) {
    throw new Error(`Missing article body for "${entry.title}"`);
  }
  const bodyMarkdown = `---\ntitle: ${JSON.stringify(entry.title)}\npublished: true\ndescription: ${JSON.stringify(entry.excerpt)}\ntags: ${entry.tags.join(", ")}\ncover_image: ${JSON.stringify(coverImage)}\n---\n${articleBody}`;

  const articlePayload = {
    title: entry.title,
    published: true,
    description: entry.title,
    tags: entry.tags,
    cover_image: coverImage,
    body_markdown: bodyMarkdown,
  };

  if (existingArticle) {
    await devRequest(`/articles/${existingArticle.id}`, {
      method: "PUT",
      body: JSON.stringify({ article: articlePayload }),
    });
  } else {
    await devRequest("/articles", {
      method: "POST",
      body: JSON.stringify({ article: articlePayload }),
    });
  }

  existingByTitle.set(entry.title, { ...existingArticle, title: entry.title, published: true });
  published += 1;
  console.log(`PUBLISHED: ${entry.title}`);

  if (due.length > 1) {
    await new Promise((resolve) => setTimeout(resolve, 35_000));
  }
}

console.log(`DEV publish complete for ${publishDate}: ${published} new article(s).`);
