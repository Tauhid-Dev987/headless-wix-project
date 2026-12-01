"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchCategoryBySlug, fetchTagBySlug } from "@/wix/blog/taxonomy";
import type { BlogCategory, BlogTag } from "@/wix/blog/types";
import BlogCatalog from "./BlogCatalog";

export default function BlogTaxonomyPageClient({
  kind,
  slug,
}: {
  kind: "category" | "tag";
  slug: string;
}) {
  const requestKey = `${kind}:${slug}`;
  const [state, setState] = useState<{
    key: string;
    item: BlogCategory | BlogTag | null;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loader = kind === "category" ? fetchCategoryBySlug(slug) : fetchTagBySlug(slug);
    loader
      .then((res) => {
        if (!cancelled) setState({ key: requestKey, item: res, error: null });
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            key: requestKey,
            item: null,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [kind, slug, requestKey]);

  const item = state?.key === requestKey ? state.item : undefined;
  const error = state?.key === requestKey ? state.error : null;

  if (item === undefined) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10" aria-busy="true">
        <div className="h-5 w-24 animate-pulse rounded bg-secondary" />
        <div className="mt-3 h-9 w-64 animate-pulse rounded bg-secondary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16 text-center">
        <p className="text-sm text-destructive" role="alert">
          Unable to load {kind}. {error}
        </p>
      </div>
    );
  }

  if (item === null) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          {kind === "category" ? "Category not found" : "Tag not found"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          No matching {kind} exists on this blog.
        </p>
        <Link
          href="/blog"
          className="mt-6 inline-block rounded-control bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground no-underline"
        >
          Back to blog
        </Link>
      </div>
    );
  }

  const category = kind === "category" ? (item as BlogCategory) : null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground no-underline hover:text-foreground"
      >
        ← All articles
      </Link>

      <header className="mt-5 mb-10">
        <p className="eyebrow">{kind === "category" ? "Category" : "Tag"}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {item.label}
        </h1>
        {category?.description && (
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">
            {category.description}
          </p>
        )}
      </header>

      <BlogCatalog
        initialCategoryId={kind === "category" ? item.id : undefined}
        initialTagId={kind === "tag" ? item.id : undefined}
      />
    </div>
  );
}
