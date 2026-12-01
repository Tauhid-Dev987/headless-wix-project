import type { Metadata } from "next";
import ServicesCatalog from "@/components/innovotech/ServicesCatalog";

export const metadata: Metadata = {
  title: "Services — InnovoTech",
  description:
    "Browse and book custom software, automation, data analytics, and web development services from InnovoTech.",
};

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
      <header className="mb-10">
        <p className="eyebrow">Wix Bookings Catalog</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Software &amp; Consulting Services
        </h1>
        <p className="mt-3 max-w-2xl text-base text-muted-foreground">
          Select an appointment or course to view live availability and book a session.
        </p>
      </header>
      <ServicesCatalog />
    </div>
  );
}
