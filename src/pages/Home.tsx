import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { TypeAnimation } from "react-type-animation";
import { apiFetch } from "../lib/api";
import { Link } from "react-router-dom";
import type { DevToPost } from "../types/devto";
import Seo from "../components/Seo";
import { HOME_PAGE } from "../lib/page-meta";
import GitHubProjects from "../components/GitHubProjects";

type YouTubeVideo = {
  id: string;
  title: string;
  publishedAt: string;
  url: string;
  thumbnail: string;
  format: "Video" | "Short";
};

export default function Home() {
  const [posts, setPosts] = useState<DevToPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [videosLoading, setVideosLoading] = useState(true);
  const [videosError, setVideosError] = useState(false);

  useEffect(() => {
    apiFetch<{ posts: DevToPost[] }>("/api/devto/posts")
      .then((data) => setPosts(data.posts.slice(0, 3)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    apiFetch<{ videos: YouTubeVideo[] }>("/api/youtube/videos")
      .then(({ videos: latestVideos }) => setVideos(latestVideos.slice(0, 3)))
      .catch(() => setVideosError(true))
      .finally(() => setVideosLoading(false));
  }, []);

  return (
    <Layout>
      <Seo {...HOME_PAGE} />
      {/* HERO */}
      <section className="mb-20">
        <p className="font-mono text-xs text-signal mb-4 tracking-wide">
          snorty@blog:~$ whoami
        </p>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-ink leading-tight mb-5 tracking-tight">
          <TypeAnimation
            sequence={[
              "Cybersecurity & ethical hacking notes",
              2000,
              "Coding, tools and security research",
              2000,
            ]}
            wrapper="span"
            speed={50}
            repeat={Infinity}
          />
        </h1>

        <p className="text-dim text-base sm:text-lg leading-relaxed max-w-xl mb-8">
          I write about cybersecurity, ethical hacking and development: practical
          guides, experiments and the tools I build along the way.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/about"
            className="px-4 py-2 rounded-md bg-signal text-white text-sm font-medium hover:bg-signal-600 transition-colors"
          >
            About me
          </Link>
          <a
            href="https://github.com/lfazioli"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-md border border-line text-sm text-dim hover:text-ink hover:border-signal/50 transition-colors"
          >
            GitHub
          </a>
          <a
            href="https://www.fiverr.com/lorenzo_fazioli"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-md border border-line text-sm text-dim hover:text-ink hover:border-signal/50 transition-colors"
          >
            Fiverr
          </a>
        </div>
      </section>

      {/* LATEST VIDEOS */}
      <section aria-label="Latest videos" className="mb-20">
        <div className="flex items-center justify-between mb-5">
          <p className="font-mono text-xs text-signal tracking-wide">// latest videos</p>
          <Link to="/videos" className="text-xs text-dim hover:text-ink transition-colors">
            View all →
          </Link>
        </div>

        {videosLoading && <p className="text-dim text-sm" role="status">Loading latest videos...</p>}
        {videosError && <p className="text-dim text-sm" role="alert">Latest videos are temporarily unavailable.</p>}
        {!videosLoading && !videosError && videos.length === 0 && (
          <p className="text-dim text-sm">No public videos yet.</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {videos.map((video) => (
            <a
              key={video.id}
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block overflow-hidden rounded-lg border border-line bg-panel transition-colors hover:border-signal/50"
            >
              <div className="aspect-video overflow-hidden bg-panel2">
                <img
                  src={video.thumbnail}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
                />
              </div>
              <div className="p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-red-400">{video.format}</span>
                  <span className="font-mono text-[10px] text-dim">
                    {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(video.publishedAt))}
                  </span>
                </div>
                <h3 className="text-[15px] font-semibold leading-snug text-ink">{video.title}</h3>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* WHAT I DO */}
      <section className="mb-20">
        <p className="font-mono text-xs text-signal mb-3 tracking-wide">// what I do</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-line rounded-lg overflow-hidden border border-line">
          <div className="bg-panel p-6">
            <h3 className="text-sm font-semibold text-ink mb-2">Cybersecurity</h3>
            <p className="text-sm text-dim leading-relaxed">
              System analysis, vulnerability research and hardening.
            </p>
          </div>
          <div className="bg-panel p-6">
            <h3 className="text-sm font-semibold text-ink mb-2">Development</h3>
            <p className="text-sm text-dim leading-relaxed">
              Tools and applications with React, TypeScript, Python.
            </p>
          </div>
          <div className="bg-panel p-6">
            <h3 className="text-sm font-semibold text-ink mb-2">Tools & experiments</h3>
            <p className="text-sm text-dim leading-relaxed">
              IPScan for Raycast and other ongoing experiments.
            </p>
          </div>
        </div>
      </section>

      <GitHubProjects />

      {/* LATEST POSTS */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <p className="font-mono text-xs text-signal tracking-wide">// latest posts</p>
          <Link to="/posts" className="text-xs text-dim hover:text-ink transition-colors">
            View all →
          </Link>
        </div>

        {loading && <p className="text-dim text-sm">Loading...</p>}
        {!loading && posts.length === 0 && <p className="text-dim text-sm">No posts yet.</p>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {posts.map((p) => (
            <a
              key={p.url}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block overflow-hidden rounded-lg border border-line bg-panel transition-colors hover:border-signal/50"
            >
              {p.image && (
                <div className="aspect-video overflow-hidden bg-panel2">
                  <img
                    src={p.image}
                    alt={p.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
                  />
                </div>
              )}
              <div className="p-4">
                <h2 className="text-[15px] font-semibold leading-snug text-ink group-hover:text-signal">
                  {p.title}
                </h2>
                <p className="mt-2 text-xs font-mono text-dim">{p.published_at.slice(0, 10)}</p>
                <span className="mt-3 inline-block text-xs text-signal">Read on DEV.to ↗</span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </Layout>
  );
}
