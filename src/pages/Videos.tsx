import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Seo from "../components/Seo";
import { apiFetch } from "../lib/api";
import { VIDEOS_PAGE } from "../lib/page-meta";

type YouTubeVideo = {
  id: string;
  title: string;
  publishedAt: string;
  url: string;
  thumbnail: string;
  format: "Video" | "Short";
};

export default function Videos() {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    apiFetch<{ videos: YouTubeVideo[] }>("/api/youtube/videos")
      .then(({ videos: latestVideos }) => setVideos(latestVideos))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <Seo {...VIDEOS_PAGE} />

      <section className="mb-10 sm:mb-14">
        <p className="font-mono text-xs text-signal mb-3 tracking-wide">// watch & learn</p>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold text-ink tracking-tight mb-4">
              Videos from Snorty.
            </h1>
            <p className="max-w-2xl text-dim leading-relaxed">
              Tutorials, project updates, and short explainers on cybersecurity and development.
              New public uploads appear here automatically.
            </p>
          </div>
          <a
            href="https://www.youtube.com/@lfazioli21"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-500"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/>
            </svg>
            Visit YouTube channel
          </a>
        </div>
      </section>

      {loading && <p className="text-sm text-dim" role="status">Loading latest videos...</p>}
      {error && (
        <p className="text-sm text-dim" role="alert">
          Videos are temporarily unavailable. Visit the{" "}
          <a className="text-signal hover:text-ink" href="https://www.youtube.com/@lfazioli21" target="_blank" rel="noopener noreferrer">
            YouTube channel
          </a>{" "}
          to see the latest uploads.
        </p>
      )}
      {!loading && !error && videos.length === 0 && (
        <p className="text-sm text-dim">No public videos are available yet.</p>
      )}

      <section aria-label="YouTube videos" className="grid gap-6 md:grid-cols-2 md:items-start">
        {videos.map((video) => (
          <article
            key={video.id}
            className="overflow-hidden rounded-xl border border-line bg-panel transition-colors hover:border-signal/40"
          >
            <div className="relative aspect-video bg-black">
              {playingVideo === video.id ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
                  title={video.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPlayingVideo(video.id)}
                  className="group relative h-full w-full"
                  aria-label={`Play ${video.title}`}
                >
                  <img
                    src={video.thumbnail}
                    alt=""
                    className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-70"
                    loading="lazy"
                  />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-20 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg transition-transform group-hover:scale-105">
                      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                  </span>
                </button>
              )}
            </div>
            <div className="p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="font-mono text-xs text-signal">{video.format}</p>
                <span className="font-mono text-[10px] uppercase tracking-wider text-dim">
                  {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(video.publishedAt))}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-ink">{video.title}</h2>
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-signal transition-colors hover:text-ink"
              >
                Open on YouTube <span aria-hidden="true">↗</span>
              </a>
            </div>
          </article>
        ))}
      </section>
    </Layout>
  );
}
