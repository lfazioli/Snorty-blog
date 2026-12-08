// Server-rendered HTML for every route the SPA answers.
//
// The app is client-rendered, so without this every URL served the same 1.4 KB
// shell: one generic title, one generic description, no canonical, no Open
// Graph and an empty <div id="root">. Google renders JavaScript and would
// eventually see what <Seo /> injects, but only on a second pass — and
// Facebook, LinkedIn, X, Slack and WhatsApp never do.
//
// This endpoint keeps the SPA exactly as it is and rewrites the shell before
// serving it: the <head> for every public/admin route. Naming it statically
// (rather than /api/page/[...path]) keeps it clear of the filesystem handler.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { requestOrigin, resolveSiteUrl } from "../server/site-url.js";
import { buildSeoMeta, injectSeoMeta, injectShellBody, shellIconHref } from "../src/lib/seo-meta.js";
import { NOT_FOUND_PAGE, adminPage, normalizePath, publicPage } from "../src/lib/page-meta.js";

async function fetchShell(origin: string) {
  // The built index.html is served by the filesystem handler, which runs before
  // the catch-all that reaches this function, so this cannot recurse.
  const response = await fetch(`${origin}/index.html`, { headers: { accept: "text/html" } });
  if (!response.ok) throw new Error(`Shell request failed with ${response.status}`);
  return response.text();
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const requested = Array.isArray(req.query.path) ? req.query.path[0] : req.query.path;
  const path = normalizePath(typeof requested === "string" ? requested : "");
  const deployment = requestOrigin(req.headers);
  const siteUrl = resolveSiteUrl(req.headers);

  let shell: string;
  try {
    shell = await fetchShell(deployment);
  } catch (error) {
    console.error("PAGE_SHELL_ERROR:", error);
    return res.status(502).send("Unable to load the application shell");
  }

  const fallbackImage = shellIconHref(shell);

  const send = (status: number, meta: Parameters<typeof injectSeoMeta>[1], cacheControl: string, body = "") => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", cacheControl);
    return res.status(status).send(injectShellBody(injectSeoMeta(shell, meta), body));
  };

  // A real 404 rather than the soft 404 the SPA catch-all produced: an unknown
  // URL used to answer 200 with the shell, so a crawler had to render the page
  // to find out it did not exist.
  const notFound = () =>
    send(
      404,
      buildSeoMeta({ siteUrl, ...NOT_FOUND_PAGE, path: path || "/", fallbackImage }),
      // Never cache missing pages; a later deploy may add the requested route.
      "no-store"
    );

  if (!path) return notFound();

  const page = publicPage(path) || adminPage(path);
  if (!page) return notFound();
  const meta = buildSeoMeta({ siteUrl, ...page, fallbackImage });
  // The shell is the same for every visitor; only a deploy changes it.
  return send(200, meta, page.noIndex ? "no-store" : "public, s-maxage=600, stale-while-revalidate=86400");
}
