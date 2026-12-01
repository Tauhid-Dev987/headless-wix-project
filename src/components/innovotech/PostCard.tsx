"use client";

import Link from "next/link";
import { imgAttrs } from "@/wix/media";
import { formatCount, postMetaLine, postPath } from "@/wix/blog/posts";
import type { PostSummary } from "@/wix/blog/types";

export function PostByline({ post }: { post: PostSummary }) {
  const parts = [
    post.authorName,
    post.viewCount !== undefined ? `${formatCount(post.viewCount)} views` : "",
    post.commentCount !== undefined ? `${formatCount(post.commentCount)} comments` : "",
    post.likeCount !== undefined ? `${formatCount(post.likeCount)} likes` : "",
  ].filter(Boolean);

  if (!parts.length) return null;

  return (
    <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
      {post.authorAvatarUrl && (
        <img
          src={post.authorAvatarUrl}
          alt=""
          width={20}
          height={20}
          loading="lazy"
          className="h-5 w-5 rounded-full object-cover"
        />
      )}
      <span>{parts.join(" · ")}</span>
    </p>
  );
}

export default function PostCard({ post }: { post: PostSummary }) {
  const metaLine = postMetaLine(post);
  const coverAttrs = imgAttrs(post.coverUrl, "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw", 9 / 16);

  return (
    <Link
      href={postPath(post.slug)}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-background no-underline transition-colors hover:border-primary/50"
    >
      {post.coverUrl && (
        <div className="aspect-[16/9] w-full overflow-hidden bg-secondary">
          <img
            {...coverAttrs}
            alt={post.coverAlt}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        {post.pinned && (
          <span className="mb-2 inline-block self-start rounded-control bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
            Pinned
          </span>
        )}
        <h3 className="text-lg font-semibold leading-snug text-foreground group-hover:text-primary">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>
        )}

        <div className="mt-auto pt-4">
          {metaLine && (
            <p className="text-xs text-muted-foreground">
              <time dateTime={post.dateISO}>{metaLine}</time>
            </p>
          )}
          <PostByline post={post} />
        </div>
      </div>
    </Link>
  );
}
