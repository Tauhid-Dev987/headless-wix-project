import type { Metadata } from "next";
import BlogCatalog from "@/components/innovotech/BlogCatalog";

export const metadata: Metadata = {
  title: "Engineering Blog — InnovoTech",
  description:
    "Read articles on custom software development, automation, and software engineering trends from InnovoTech.",
};

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
      <header className="mb-10">
        <p className="eyebrow">Wix Blog</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Engineering &amp; Technology Insights
        </h1>
        <p className="mt-3 max-w-2xl text-base text-muted-foreground">
          Guides, architectural perspectives, and software industry trends published on InnovoTech.
        </p>
      </header>
      <BlogCatalog />
    </div>
  );
}
