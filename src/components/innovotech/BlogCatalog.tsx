"use client";

import Link from "next/link";
import { useBlogFeed } from "@/hooks/blog/useBlogFeed";
import { categoryPath } from "@/wix/blog/posts";
import PostCard from "./PostCard";

const pill = (active: boolean) =>
  `rounded-control border px-4 py-1.5 text-sm font-medium no-underline transition-colors ${
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border bg-background text-foreground hover:bg-secondary"
  }`;

export default function BlogCatalog({
  initialCategoryId,
  initialTagId,
}: {
  initialCategoryId?: string | null;
  initialTagId?: string | null;
}) {
  const {
    posts,
    categories,
    activeCategoryId,
    hasMore,
    loadMore,
    loadingMore,
    error,
  } = useBlogFeed({ initialCategoryId, initialTagId });

  const visibleCategories = categories.filter((c) => c.postCount > 0);

  return (
    <div>
      {visibleCategories.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Blog categories">
          <Link
            href="/blog"
            className={pill(activeCategoryId === null)}
            aria-current={activeCategoryId === null ? "page" : undefined}
          >
            All
          </Link>
          {visibleCategories.map((c) => (
            <Link
              key={c.id}
              href={categoryPath(c.slug)}
              className={pill(activeCategoryId === c.id)}
              aria-current={activeCategoryId === c.id ? "page" : undefined}
            >
              {c.label}
            </Link>
          ))}
        </div>
      )}

      {error && (
        <p className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
          Unable to load posts. {error}
        </p>
      )}

      {posts === null ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="overflow-hidden rounded-lg border border-border p-5">
              <div className="aspect-[16/9] animate-pulse rounded-md bg-secondary" />
              <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-secondary" />
              <div className="mt-2 h-4 w-full animate-pulse rounded bg-secondary" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        !error && (
          <div className="rounded-lg border border-border bg-secondary/40 px-6 py-16 text-center">
            <p className="text-base font-medium text-foreground">No posts published yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Check back soon for new engineering articles from InnovoTech.
            </p>
          </div>
        )
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
          {hasMore && (
            <div className="mt-10 text-center">
              <button
                type="button"
                disabled={loadingMore}
                onClick={loadMore}
                className="rounded-control border border-border bg-background px-6 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-50"
              >
                {loadingMore ? "Loading…" : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
