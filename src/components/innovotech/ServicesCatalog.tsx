"use client";

import { useServices } from "@/hooks/bookings/useServices";
import { OTHER_LOCATIONS_ID } from "@/wix/bookings/services-store";
import ServiceCard from "./ServiceCard";

const pill = (active: boolean) =>
  `rounded-control border px-4 py-1.5 text-sm font-medium transition-colors ${
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border bg-background text-foreground hover:bg-secondary"
  }`;

export default function ServicesCatalog() {
  const {
    services,
    categories,
    locations,
    hasOtherLocations,
    activeCategoryId,
    setActiveCategoryId,
    activeLocationId,
    setActiveLocationId,
    hasMore,
    loadingMore,
    loadMore,
    error,
  } = useServices();

  const locationOptions = locations.length + (hasOtherLocations ? 1 : 0);

  return (
    <div>
      {categories.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Service categories">
          <button
            type="button"
            className={pill(activeCategoryId === null)}
            onClick={() => setActiveCategoryId(null)}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={pill(activeCategoryId === c.id)}
              onClick={() => setActiveCategoryId(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {locationOptions > 1 && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Service locations">
          <button
            type="button"
            className={pill(activeLocationId === null)}
            onClick={() => setActiveLocationId(null)}
          >
            All locations
          </button>
          {locations.map((l) => (
            <button
              key={l.id}
              type="button"
              className={pill(activeLocationId === l.id)}
              onClick={() => setActiveLocationId(l.id)}
            >
              {l.name}
            </button>
          ))}
          {hasOtherLocations && (
            <button
              type="button"
              className={pill(activeLocationId === OTHER_LOCATIONS_ID)}
              onClick={() => setActiveLocationId(OTHER_LOCATIONS_ID)}
            >
              Other locations
            </button>
          )}
        </div>
      )}

      {error && (
        <p className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
          Unable to load services. {error}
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
        !error && (
          <div className="rounded-lg border border-border bg-secondary/40 px-6 py-16 text-center">
            <p className="text-base font-medium text-foreground">No services available right now</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Publish a booking service in your Wix dashboard to display it here.
            </p>
          </div>
        )
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
          {hasMore && (
            <div className="mt-10 text-center">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => void loadMore()}
                className="rounded-control border border-border bg-background px-6 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-50"
              >
                {loadingMore ? "Loading…" : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
