import { Suspense } from "react";
import type { Metadata } from "next";
import BlogPostSurface from "@/components/innovotech/BlogPostSurface";

export const metadata: Metadata = {
  title: "Article — InnovoTech Blog",
};

async function BlogPostLoader({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const fullSlug = slug.map((part) => decodeURIComponent(part)).join("/");
  return <BlogPostSurface slug={fullSlug} />;
}

export default function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-6 py-12" aria-busy="true">
          <div className="h-4 w-28 animate-pulse rounded bg-secondary" />
          <div className="mt-4 h-10 w-3/4 animate-pulse rounded bg-secondary" />
          <div className="mt-6 aspect-[16/9] animate-pulse rounded-lg bg-secondary" />
        </div>
      }
    >
      <BlogPostLoader params={params} />
    </Suspense>
  );
}
