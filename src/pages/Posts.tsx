import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { apiFetch } from "../lib/api";
import type { DevToPost } from "../types/devto";
import Seo from "../components/Seo";
import { POSTS_PAGE } from "../lib/page-meta";

export default function PostsPage() {
  const [posts, setPosts] = useState<DevToPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    const loadPosts = () => {
      apiFetch<{ posts: DevToPost[] }>(`/api/devto/posts?_=${Date.now()}`)
        .then((data) => {
          if (active) setPosts(data.posts);
        })
        .catch(() => {
          if (active) setError("Failed to load posts.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };

    loadPosts();
    const interval = window.setInterval(loadPosts, 60_000);
    const onVisibility = () => {
      if (document.visibilityState === "visible") loadPosts();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query
      .trim()
      .toLocaleLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (!normalizedQuery) return posts;

    return posts.filter((post) =>
      post.title
        .toLocaleLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .includes(normalizedQuery)
    );
  }, [posts, query]);

  return (
    <Layout>
      <Seo {...POSTS_PAGE} />
      <p className="font-mono text-xs text-signal mb-3 tracking-wide">// dev.to posts</p>
      <h1 className="text-2xl sm:text-3xl font-semibold text-ink mb-8 tracking-tight">
        Posts on dev.to
      </h1>

      <div className="relative mb-8">
        <label htmlFor="post-search" className="sr-only">
          Search the posts
        </label>
        <svg
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-dim"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="11" cy="11" r="6.5" strokeWidth="2" />
          <path d="m16 16 4 4" strokeLinecap="round" strokeWidth="2" />
        </svg>
        <input
          id="post-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search for a post..."
          className="w-full rounded-lg border border-line bg-panel py-3 pl-10 pr-4 text-sm text-ink placeholder:text-dim transition-colors hover:border-signal/50 focus:border-signal focus:outline-none"
        />
      </div>

      {loading && <p className="text-dim text-sm">Loading...</p>}
      {error && <p className="text-danger text-sm">{error}</p>}
      {!loading && !error && posts.length === 0 && (
        <p className="text-dim text-sm">No posts yet.</p>
      )}

      {!loading && !error && posts.length > 0 && filteredPosts.length === 0 && (
        <p className="text-dim text-sm">No posts found for “{query.trim()}”.</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {filteredPosts.map((post) => (
          <a
            key={post.url}
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block overflow-hidden rounded-lg border border-line bg-panel transition-colors hover:border-signal/50"
          >
            {post.image && (
              <div className="aspect-video overflow-hidden bg-panel2">
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
                />
              </div>
            )}
            <div className="p-4">
              <h2 className="text-[15px] font-semibold leading-snug text-ink group-hover:text-signal">
                {post.title}
              </h2>
              <p className="mt-2 text-xs font-mono text-dim">{post.published_at.slice(0, 10)}</p>
              <span className="mt-3 inline-block text-xs text-signal">Read on DEV.to ↗</span>
            </div>
          </a>
        ))}
      </div>
    </Layout>
  );
}
