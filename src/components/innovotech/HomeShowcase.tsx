"use client";

import Link from "next/link";
import { useServices } from "@/hooks/bookings/useServices";
import { useBlogFeed } from "@/hooks/blog/useBlogFeed";
import ServiceCard from "./ServiceCard";
import PostCard from "./PostCard";

export default function HomeShowcase() {
  const {
    services,
    error: servicesError,
  } = useServices({ pageSize: 6 });

  const {
    posts,
    error: postsError,
  } = useBlogFeed({ pageSize: 6 });

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-secondary/60 to-background">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20 lg:px-10">
          <p className="eyebrow">Custom Software Development &amp; Consulting</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            InnovoTech builds tailored software, automation, and analytics systems
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Book a consultation or training session directly from our live service catalog, and
            read practical engineering insights from our team.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/services"
              className="rounded-control bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground no-underline transition-opacity hover:opacity-90"
            >
              Explore Services
            </Link>
            <Link
              href="/blog"
              className="rounded-control border border-border bg-background px-6 py-3 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-secondary"
            >
              Read Engineering Blog
            </Link>
          </div>
        </div>
      </section>

      {/* Live Services from Wix Bookings */}
      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Wix Bookings</p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Available Services
            </h2>
          </div>
          <Link
            href="/services"
            className="text-sm font-semibold text-primary no-underline hover:underline"
          >
            View all services →
          </Link>
        </div>

        {servicesError && (
          <p className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
            Unable to load services. {servicesError}
          </p>
        )}

        {services === null ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="overflow-hidden rounded-lg border border-border p-5">
                <div className="aspect-[16/10] animate-pulse rounded-md bg-secondary" />
                <div className="mt-4 h-5 w-2/3 animate-pulse rounded bg-secondary" />
                <div className="mt-2 h-4 w-full animate-pulse rounded bg-secondary" />
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          !servicesError && (
            <p className="rounded-lg border border-border bg-secondary/40 px-6 py-10 text-center text-sm text-muted-foreground">
              No services published yet.
            </p>
          )
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </section>

      {/* Live Blog Posts from Wix Blog */}
      <section className="border-t border-border bg-secondary/25">
        <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Wix Blog</p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Latest Articles
              </h2>
            </div>
            <Link
              href="/blog"
              className="text-sm font-semibold text-primary no-underline hover:underline"
            >
              View all articles →
            </Link>
          </div>

          {postsError && (
            <p className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
              Unable to load blog posts. {postsError}
            </p>
          )}

          {posts === null ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="overflow-hidden rounded-lg border border-border bg-background p-5">
                  <div className="aspect-[16/9] animate-pulse rounded-md bg-secondary" />
                  <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-secondary" />
                  <div className="mt-2 h-4 w-full animate-pulse rounded bg-secondary" />
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            !postsError && (
              <p className="rounded-lg border border-border bg-background px-6 py-10 text-center text-sm text-muted-foreground">
                No blog posts published yet.
              </p>
            )
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
