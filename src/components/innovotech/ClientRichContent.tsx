"use client";

import dynamic from "next/dynamic";
import type { RichContentProps } from "@/components/blog/RichContent";

const RichContent = dynamic(() => import("@/components/blog/RichContent"), {
  ssr: false,
  loading: () => (
    <div className="space-y-3" aria-busy="true">
      <div className="h-4 w-full animate-pulse rounded bg-secondary" />
      <div className="h-4 w-5/6 animate-pulse rounded bg-secondary" />
      <div className="h-4 w-4/6 animate-pulse rounded bg-secondary" />
    </div>
  ),
});

export default function ClientRichContent(props: RichContentProps) {
  return <RichContent {...props} />;
}
