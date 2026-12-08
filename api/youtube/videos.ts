import type { VercelRequest, VercelResponse } from "@vercel/node";

const CHANNEL_ID = "UCKpvL2t0wTrN2vyLhQg3l0Q";
const YOUTUBE_FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export type YouTubeVideo = {
  id: string;
  title: string;
  publishedAt: string;
  url: string;
  thumbnail: string;
  format: "Video" | "Short";
};

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'");
}

export function parseYouTubeFeed(xml: string): YouTubeVideo[] {
  return Array.from(xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g))
    .map(([, entry]) => {
      const read = (tag: string) => {
        const match = entry.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
        return match ? decodeXml(match[1].trim()) : "";
      };
      const id = read("yt:videoId");
      const title = read("title");
      const publishedAt = read("published");
      const date = new Date(publishedAt);
      const linkTag = entry.match(/<link\b[^>]*rel=["']alternate["'][^>]*>/i)?.[0] ?? "";
      const url = linkTag.match(/\bhref=["']([^"']+)["']/i)?.[1] ?? "";
      if (!VIDEO_ID_PATTERN.test(id) || !title || Number.isNaN(date.getTime())) return null;

      let isShort = false;
      try {
        isShort = new URL(url).pathname.startsWith("/shorts/");
      } catch {
        // The canonical watch URL remains valid if a feed entry omits its link.
      }

      return {
        id,
        title,
        publishedAt: date.toISOString(),
        url: `https://www.youtube.com/watch?v=${id}`,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        format: isShort ? "Short" : "Video",
      } satisfies YouTubeVideo;
    })
    .filter((video): video is YouTubeVideo => video !== null);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const response = await fetch(YOUTUBE_FEED_URL, {
      headers: { Accept: "application/atom+xml, application/xml" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("YOUTUBE_FEED_ERROR:", response.status, response.statusText);
      return res.status(502).json({ error: "Unable to load YouTube videos" });
    }

    const videos = parseYouTubeFeed(await response.text());
    res.setHeader("Cache-Control", "public, s-maxage=900, stale-while-revalidate=3600");
    return res.status(200).json({ videos });
  } catch (error) {
    console.error("YOUTUBE_VIDEOS_ERROR:", error);
    return res.status(502).json({ error: "Unable to load YouTube videos" });
  }
}
