"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePost } from "@/hooks/blog/usePost";
import { useComments } from "@/hooks/blog/useComments";
import { categoryPath, formatCount, postMetaLine, tagPath } from "@/wix/blog/posts";
import { imgAttrs } from "@/wix/media";
import type { BlogComment } from "@/wix/blog/types";
import ClientRichContent from "./ClientRichContent";
import PostCard from "./PostCard";

function CommentForm({
  onSubmit,
  disabled,
  placeholder,
  submitLabel = "Post comment",
  onCancel,
}: {
  onSubmit: (text: string) => Promise<unknown>;
  disabled: boolean;
  placeholder: string;
  submitLabel?: string;
  onCancel?: () => void;
}) {
  const [text, setText] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const ok = await onSubmit(text);
    if (ok) setText("");
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        rows={3}
        disabled={disabled}
        className="w-full rounded-md border border-border bg-background p-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
      />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-control px-4 py-2 text-sm text-muted-foreground hover:bg-secondary"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={disabled || !text.trim()}
          className="rounded-control bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

function CommentThread({ referenceId }: { referenceId: string }) {
  const {
    comments,
    replies,
    hasMore,
    loadingMore,
    saving,
    needsSignIn,
    sort,
    error,
    loadMore,
    loadReplies,
    setSort,
    create,
    remove,
  } = useComments({ referenceId });

  const [replyTo, setReplyTo] = useState<{ parentId: string; topLevelId: string } | null>(
    null,
  );

  const renderComment = (comment: BlogComment, isReply = false) => (
    <div
      key={comment.id}
      className={isReply ? "ml-6 border-l-2 border-border pl-4" : ""}
    >
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {comment.authorAvatarUrl && (
          <img
            src={comment.authorAvatarUrl}
            alt=""
            width={24}
            height={24}
            className="h-6 w-6 rounded-full object-cover"
          />
        )}
        {comment.authorName && (
          <span className="font-semibold text-foreground">{comment.authorName}</span>
        )}
        {comment.parentAuthorName && (
          <span>replying to {comment.parentAuthorName}</span>
        )}
        {comment.dateLabel && (
          <time dateTime={comment.dateISO}>{comment.dateLabel}</time>
        )}
        {comment.status === "PENDING" && (
          <span className="rounded-control bg-secondary px-2 py-0.5 text-[11px]">
            Awaiting approval
          </span>
        )}
      </div>

      <div className="mt-2 text-sm text-foreground">
        {comment.status === "DELETED" ? (
          <p className="italic text-muted-foreground">This comment was deleted.</p>
        ) : (
          comment.text
            .split("\n")
            .filter(Boolean)
            .map((line, idx) => (
              <p key={idx} className="whitespace-pre-wrap leading-relaxed">
                {line}
              </p>
            ))
        )}
      </div>

      <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
        {comment.status !== "DELETED" && (
          <button
            type="button"
            onClick={() =>
              setReplyTo({
                parentId: comment.id,
                topLevelId: comment.topLevelId ?? comment.id,
              })
            }
            className="hover:text-foreground"
          >
            Reply
          </button>
        )}
        {comment.isOwn && (
          <button
            type="button"
            onClick={() => remove(comment.id)}
            className="text-destructive hover:underline"
          >
            Delete
          </button>
        )}
      </div>

      {replyTo?.parentId === comment.id && (
        <div className="mt-3">
          <CommentForm
            disabled={saving}
            placeholder="Write a reply…"
            submitLabel="Reply"
            onCancel={() => setReplyTo(null)}
            onSubmit={async (text) => {
              const created = await create(text, replyTo);
              if (created) setReplyTo(null);
              return created;
            }}
          />
        </div>
      )}
    </div>
  );

  return (
    <section className="mt-14 border-t border-border pt-10" aria-label="Comments">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-foreground">Comments</h2>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as "NEWEST_FIRST" | "OLDEST_FIRST")}
          className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground"
          aria-label="Sort comments"
        >
          <option value="NEWEST_FIRST">Newest first</option>
          <option value="OLDEST_FIRST">Oldest first</option>
        </select>
      </div>

      {needsSignIn && (
        <p className="mb-4 rounded-md border border-border bg-secondary px-4 py-3 text-sm text-foreground" role="status">
          Sign in to comment on this post.
        </p>
      )}

      {error && (
        <p className="mb-4 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <CommentForm
        disabled={saving}
        placeholder="Share your thoughts on this article…"
        onSubmit={(text) => create(text)}
      />

      <div className="mt-8 space-y-6">
        {comments === null ? (
          <div className="space-y-4" aria-busy="true">
            <div className="h-16 animate-pulse rounded-md bg-secondary" />
            <div className="h-16 animate-pulse rounded-md bg-secondary" />
          </div>
        ) : comments.length === 0 ? (
          !error && (
            <p className="text-sm text-muted-foreground">
              No comments yet — start the conversation.
            </p>
          )
        ) : (
          comments.map((comment) => {
            const thread = replies[comment.id];
            return (
              <div key={comment.id} className="space-y-4 border-b border-border pb-6 last:border-b-0">
                {renderComment(comment)}
                {thread?.comments.map((reply) => renderComment(reply, true))}
                {comment.replyCount > 0 && !thread && (
                  <button
                    type="button"
                    onClick={() => loadReplies(comment.id)}
                    className="ml-6 text-xs font-medium text-primary hover:underline"
                  >
                    Show {comment.replyCount}{" "}
                    {comment.replyCount === 1 ? "reply" : "replies"}
                  </button>
                )}
                {thread?.nextCursor && (
                  <button
                    type="button"
                    disabled={thread.loading}
                    onClick={() => loadReplies(comment.id)}
                    className="ml-6 text-xs font-medium text-primary hover:underline"
                  >
                    {thread.loading ? "Loading…" : "More replies"}
                  </button>
                )}
              </div>
            );
          })
        )}

        {hasMore && (
          <button
            type="button"
            disabled={loadingMore}
            onClick={loadMore}
            className="rounded-control border border-border px-5 py-2 text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-50"
          >
            {loadingMore ? "Loading…" : "Load more comments"}
          </button>
        )}
      </div>
    </section>
  );
}

export default function BlogPostSurface({ slug }: { slug: string }) {
  const {
    post,
    notFound,
    categories,
    tags,
    related,
    isLiked,
    likeCount,
    likeCountLoaded,
    viewCount,
    commentCount,
    liking,
    toggleLike,
    error,
  } = usePost({ slug });

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-foreground">Post not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          It may have been unpublished or moved.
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

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        <p className="text-sm text-destructive" role="alert">
          Unable to load post. {error}
        </p>
      </div>
    );
  }

  if (post === null) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-12" aria-busy="true">
        <div className="h-4 w-28 animate-pulse rounded bg-secondary" />
        <div className="mt-4 h-10 w-3/4 animate-pulse rounded bg-secondary" />
        <div className="mt-6 aspect-[16/9] animate-pulse rounded-lg bg-secondary" />
      </div>
    );
  }

  const metaLine = postMetaLine(post);
  const coverAttrs = imgAttrs(post.coverUrl, "(min-width: 1024px) 768px, 100vw", 9 / 16);

  return (
    <article className="mx-auto max-w-4xl px-6 py-10 lg:px-10 lg:py-14">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground no-underline hover:text-foreground"
      >
        ← All articles
      </Link>

      <header className="mt-6">
        {categories.length > 0 && (
          <p className="eyebrow">
            {categories.map((c, idx) => (
              <span key={c.id}>
                {idx > 0 && " · "}
                <Link href={categoryPath(c.slug)} className="no-underline hover:underline">
                  {c.label}
                </Link>
              </span>
            ))}
          </p>
        )}

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {post.title}
        </h1>

        {(post.authorName || metaLine) && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {post.authorAvatarUrl && (
              <img
                src={post.authorAvatarUrl}
                alt=""
                width={24}
                height={24}
                className="h-6 w-6 rounded-full object-cover"
              />
            )}
            {post.authorName && (
              <span className="font-medium text-foreground">{post.authorName}</span>
            )}
            {post.authorName && metaLine && <span aria-hidden="true">·</span>}
            {metaLine && <time dateTime={post.dateISO}>{metaLine}</time>}
            {post.updatedLabel && post.updatedISO !== post.dateISO && (
              <span>
                · Updated <time dateTime={post.updatedISO}>{post.updatedLabel}</time>
              </span>
            )}
          </div>
        )}
      </header>

      {post.coverUrl && (
        <div className="mt-8 max-h-[45vh] overflow-hidden rounded-lg border border-border bg-secondary">
          <img
            {...coverAttrs}
            alt={post.coverAlt}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="mt-8">
        <ClientRichContent
          content={post.richContent}
          fallbackParagraphs={post.paragraphs}
        />
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-border pt-5 text-sm text-muted-foreground">
        {viewCount !== undefined && <span>{formatCount(viewCount)} views</span>}
        {commentCount !== undefined && <span>{formatCount(commentCount)} comments</span>}

        <button
          type="button"
          onClick={toggleLike}
          disabled={liking}
          aria-pressed={isLiked}
          className={`ml-auto inline-flex items-center gap-2 rounded-control border px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-50 ${
            isLiked
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-background text-foreground hover:bg-secondary"
          }`}
        >
          <span aria-hidden="true">{isLiked ? "♥" : "♡"}</span>
          <span>{isLiked ? "Liked" : "Like"}</span>
          {likeCountLoaded || likeCount !== undefined ? (
            likeCount !== undefined && (
              <span className="tabular-nums">{formatCount(likeCount)}</span>
            )
          ) : (
            <span
              className="inline-block h-3 w-5 animate-pulse rounded bg-secondary"
              aria-hidden="true"
            />
          )}
        </button>
      </div>

      {tags.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {tags.map((t) => (
            <Link
              key={t.id}
              href={tagPath(t.slug)}
              className="rounded-control border border-border px-3 py-1 text-xs font-medium text-muted-foreground no-underline hover:bg-secondary hover:text-foreground"
            >
              {t.label}
            </Link>
          ))}
        </div>
      )}

      {related && related.length > 0 && (
        <aside className="mt-14 border-t border-border pt-10">
          <h2 className="mb-6 text-xl font-semibold text-foreground">Related posts</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {related.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </aside>
      )}

      {post.commentingEnabled && post.referenceId && (
        <CommentThread referenceId={post.referenceId} />
      )}
    </article>
  );
}
