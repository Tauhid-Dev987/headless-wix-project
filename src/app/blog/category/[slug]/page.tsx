import { Suspense } from "react";
import type { Metadata } from "next";
import BlogTaxonomyPageClient from "@/components/innovotech/BlogTaxonomyPageClient";

export const metadata: Metadata = {
  title: "Category — InnovoTech Blog",
};

async function CategoryLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <BlogTaxonomyPageClient kind="category" slug={decodeURIComponent(slug)} />;
}

export default function BlogCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10" aria-busy="true">
          <div className="h-5 w-24 animate-pulse rounded bg-secondary" />
          <div className="mt-3 h-9 w-64 animate-pulse rounded bg-secondary" />
        </div>
      }
    >
      <CategoryLoader params={params} />
    </Suspense>
  );
}
