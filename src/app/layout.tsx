import { Suspense } from "react";
import type { Metadata } from "next";
import SiteHeader from "@/components/innovotech/SiteHeader";
import SiteFooter from "@/components/innovotech/SiteFooter";
import "../styles/global.css";

export const metadata: Metadata = {
  title: "InnovoTech — Custom Software Development & Consulting",
  description:
    "Book software automation, data analytics, and web development services, or explore engineering insights from InnovoTech.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Suspense
          fallback={
            <header className="h-[69px] border-b border-border bg-background" />
          }
        >
          <SiteHeader />
        </Suspense>
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
