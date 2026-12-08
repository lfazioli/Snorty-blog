// One function for the three machine-readable files the site publishes:
// /robots.txt, /sitemap.xml and /feed.xml. They were three separate endpoints,
// which is the natural shape but not an affordable one: a Vercel deployment on
// the Hobby plan may contain at most 12 Serverless Functions, and adding the
// feed took the project to 14, so production stopped building entirely.
//
// The public URLs are unchanged — vercel.json already rewrote them onto
// /api/*, and now rewrites all three onto /api/seo with a `kind`.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { resolveSiteUrl } from "../server/site-url.js";

function xml(value: string) {
  return value.replace(/[<>&'"]/g, (character) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[character]!);
}

// Only routes that exist in src/main.tsx are listed: advertising an
// authentication surface wider than the real one helps nobody.
const DISALLOW = ["/api/", "/dashboard", "/login"];

function robots(req: VercelRequest, res: VercelResponse) {
  const origin = resolveSiteUrl(req.headers);
  const lines = ["User-agent: *", "Allow: /", ...DISALLOW.map((path) => `Disallow: ${path}`)];
  if (origin) lines.push("", `Sitemap: ${origin}/sitemap.xml`);
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600");
  return res.status(200).send(`${lines.join("\n")}\n`);
}

type SitemapPage = {
  path: string;
  priority: string;
  changefreq: string;
};

function sitemap(req: VercelRequest, res: VercelResponse) {
  const origin = resolveSiteUrl(req.headers);
  if (!origin) return res.status(500).send("SITE_URL is not configured");
  const pages: SitemapPage[] = [
    { path: "/", priority: "1.0", changefreq: "weekly" },
    { path: "/posts", priority: "0.8", changefreq: "daily" },
    // The toolbox is a public, indexable section of the site.
    { path: "/tools", priority: "0.8", changefreq: "weekly" },
    { path: "/videos", priority: "0.8", changefreq: "weekly" },
    { path: "/about", priority: "0.5", changefreq: "monthly" },
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((page) => `  <url><loc>${xml(`${origin}${page.path}`)}</loc><changefreq>${page.changefreq}</changefreq><priority>${page.priority}</priority></url>`).join("\n")}\n</urlset>`;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).send(body);
}

// Keep the familiar site feed URL while sending readers to DEV's actual feed.
function feed(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Location", "https://dev.to/feed/lfazioli");
  res.setHeader("Cache-Control", "no-store");
  return res.status(301).send("");
}

const KINDS = { robots, sitemap, feed };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const requested = Array.isArray(req.query.kind) ? req.query.kind[0] : req.query.kind;
  const render = requested && Object.prototype.hasOwnProperty.call(KINDS, requested) ? KINDS[requested as keyof typeof KINDS] : null;
  // Reachable only by hand: the three real URLs always carry a kind.
  if (!render) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(404).send("Not found");
  }

  try {
    return await render(req, res);
  } catch (error) {
    console.error(`SEO_${requested!.toUpperCase()}_ERROR:`, error);
    res.setHeader("Cache-Control", "no-store");
    return res.status(500).send(`Unable to generate ${requested}`);
  }
}
