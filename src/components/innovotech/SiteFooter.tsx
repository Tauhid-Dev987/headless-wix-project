import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <div>
          <p className="font-semibold text-foreground">InnovoTech</p>
          <p className="mt-1">
            Custom software development, automation, data analytics, and engineering insights.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link href="/" className="text-foreground no-underline hover:underline">
            Overview
          </Link>
          <Link href="/services" className="text-foreground no-underline hover:underline">
            Services
          </Link>
          <Link href="/blog" className="text-foreground no-underline hover:underline">
            Blog
          </Link>
        </div>
      </div>
    </footer>
  );
}
