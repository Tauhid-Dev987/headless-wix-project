import { Suspense } from "react";
import type { Metadata } from "next";
import ServiceDetailView from "@/components/innovotech/ServiceBookingPanel";

export const metadata: Metadata = {
  title: "Book a Service — InnovoTech",
};

async function ServiceLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ServiceDetailView slug={decodeURIComponent(slug)} />;
}

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-6 py-12 lg:px-10" aria-busy="true">
          <div className="h-5 w-32 animate-pulse rounded bg-secondary" />
          <div className="mt-4 h-10 w-2/3 animate-pulse rounded bg-secondary" />
          <div className="mt-8 h-80 animate-pulse rounded-lg bg-secondary" />
        </div>
      }
    >
      <ServiceLoader params={params} />
    </Suspense>
  );
}
