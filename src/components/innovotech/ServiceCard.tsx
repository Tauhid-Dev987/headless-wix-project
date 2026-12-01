"use client";

import Link from "next/link";
import { imgAttrs } from "@/wix/media";
import type { ServiceSummary, Weekday } from "@/wix/bookings/types";

const TYPE_LABEL: Record<ServiceSummary["type"], string> = {
  APPOINTMENT: "Appointment",
  CLASS: "Class",
  COURSE: "Course",
};

const DAY_SHORT: Record<Weekday, string> = {
  MONDAY: "Mon",
  TUESDAY: "Tue",
  WEDNESDAY: "Wed",
  THURSDAY: "Thu",
  FRIDAY: "Fri",
  SATURDAY: "Sat",
  SUNDAY: "Sun",
};

export function ServicePriceLine({ service }: { service: ServiceSummary }) {
  if (!service.price) return null;
  return (
    <span className="font-semibold text-foreground">
      {service.priceFrom ? "From " : ""}
      {service.price}
      {service.basePrice && (
        <s className="ml-1.5 font-normal text-muted-foreground">{service.basePrice}</s>
      )}
      {service.discountName && (
        <span className="ml-1.5 text-xs font-medium text-primary">{service.discountName}</span>
      )}
      {service.calculatedAtCheckout && (
        <span className="ml-1.5 text-xs font-normal text-muted-foreground">
          (discount at checkout)
        </span>
      )}
    </span>
  );
}

export default function ServiceCard({ service }: { service: ServiceSummary }) {
  const imageProps = imgAttrs(service.imageUrl, "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw", 3 / 4);
  const locationNames = service.locations.map((l) => l.name).filter(Boolean);

  return (
    <Link
      href={`/services/${encodeURIComponent(service.slug)}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-background no-underline transition-colors hover:border-primary/50"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary">
        {service.imageUrl ? (
          <img
            {...imageProps}
            alt={service.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-end bg-gradient-to-br from-secondary via-secondary to-primary/10 p-5">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {TYPE_LABEL[service.type]}
            </span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-control border border-border/80 bg-background/95 px-2.5 py-1 text-xs font-semibold text-foreground backdrop-blur">
            {TYPE_LABEL[service.type]}
          </span>
          {service.conferencing && (
            <span className="rounded-control border border-border/80 bg-background/95 px-2.5 py-1 text-xs font-semibold text-primary backdrop-blur">
              Online
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold leading-snug text-foreground group-hover:text-primary">
          {service.name}
        </h3>
        {service.tagLine && (
          <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{service.tagLine}</p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-border pt-3 text-sm">
            <span className="text-muted-foreground">
              {service.durationLabel || TYPE_LABEL[service.type]}
            </span>
            <ServicePriceLine service={service} />
          </div>

          {service.offeredDays.length > 0 && (
            <p className="mt-1.5 text-xs text-muted-foreground">
              Days: {service.offeredDays.map((d) => DAY_SHORT[d]).join(", ")}
            </p>
          )}
          {locationNames.length > 0 && (
            <p className="mt-1 text-xs text-muted-foreground">{locationNames.join(" · ")}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
