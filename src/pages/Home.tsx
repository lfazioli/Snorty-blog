import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import PostCard from "../components/PostCard";
import { TypeAnimation } from "react-type-animation";
import { apiFetch } from "../lib/api";
import { Link } from "react-router-dom";
import type { DevToPost } from "../types/devto";
import Seo from "../components/Seo";
import { HOME_PAGE } from "../lib/page-meta";
import GitHubProjects from "../components/GitHubProjects";

export default function Home() {
  const [posts, setPosts] = useState<DevToPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ posts: DevToPost[] }>("/api/devto/posts")
      .then((data) => setPosts(data.posts.slice(0, 3)))
      .catch(() => {})
      .finally(() => setLoading(false));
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

      {/* YOUTUBE */}
      <section className="relative isolate overflow-hidden rounded-xl border border-red-500/20 bg-gradient-to-br from-panel via-panel to-red-950/30 p-6 sm:p-8 mb-20">
        <div className="absolute -right-10 -top-16 -z-10 h-48 w-48 rounded-full bg-red-500/10 blur-3xl" />
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_220px] md:items-center gap-8">
          <div className="max-w-xl">
            <p className="font-mono text-xs text-red-400 mb-3 tracking-wide">
              // featured short · 01 / 01
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold text-ink mb-3 tracking-tight">
              Nmap in 15 seconds
            </h2>
            <p className="text-sm sm:text-base text-dim leading-relaxed mb-6">
              A quick first look at scanning a network with Nmap. The channel is
              just getting started—more short videos to come.
            </p>
            <a
              href="https://www.youtube.com/shorts/Gl0L1Z-Ffys"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-red-600 text-white text-sm font-medium hover:bg-red-500 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/>
              </svg>
              Watch on YouTube
            </a>
          </div>

          <div className="mx-auto w-full max-w-[220px]">
            <p className="font-mono text-[10px] text-dim tracking-[0.18em] mb-2 text-center">
              SNORTY / YOUTUBE SHORTS
            </p>
            <div className="aspect-[9/16] overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl shadow-red-950/40">
              <iframe
                src="https://www.youtube-nocookie.com/embed/Gl0L1Z-Ffys?rel=0"
                title="Nmap in 15 Seconds: Scan a Network Like a Hacker"
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                loading="lazy"
              />
            </div>
          </div>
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
            <PostCard
              key={p.slug}
              title={p.title}
              date={p.published_at}
              image={p.image}
              slug={p.slug}
              excerpt={p.excerpt}
              url={p.url}
            />
          ))}
        </div>
      </section>
    </Layout>
  );
}
