"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useBookingFlow } from "@/hooks/bookings/useBookingFlow";
import { fetchServiceBySlug } from "@/wix/bookings/services";
import { imgAttrs } from "@/wix/media";
import type { CtaState, ServiceDetail, Slot } from "@/wix/bookings/types";

const chipClass = (selected: boolean, disabled = false) =>
  `rounded-control border px-4 py-1.5 text-sm font-medium transition-colors ${
    disabled
      ? "cursor-not-allowed border-border text-muted-foreground line-through opacity-60"
      : selected
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-background text-foreground hover:bg-secondary"
  }`;

const dayTileClass = (selected: boolean) =>
  `w-[72px] shrink-0 rounded-md border px-2 py-2.5 text-center transition-colors ${
    selected
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border bg-background text-foreground hover:bg-secondary"
  }`;

const inputClass =
  "w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-shadow focus:ring-2 focus:ring-primary";

const sectionLabel = "mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground";

const hourOf = (slot: Slot): number => Number(slot.startLocal.slice(11, 13));

const BUCKETS: { label: string; test: (hour: number) => boolean }[] = [
  { label: "Morning", test: (h) => h < 12 },
  { label: "Afternoon", test: (h) => h >= 12 && h < 17 },
  { label: "Evening", test: (h) => h >= 17 },
];

const TYPE_LABEL: Record<ServiceDetail["type"], string> = {
  APPOINTMENT: "Appointment",
  CLASS: "Class",
  COURSE: "Course",
};

const fmtDay = (dayKey: string, opts: Intl.DateTimeFormatOptions): string => {
  try {
    return new Date(`${dayKey}T12:00:00`).toLocaleDateString(undefined, opts);
  } catch {
    return dayKey;
  }
};

const fmtDate = (iso: string | null): string => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso.slice(0, 10);
  }
};

function ctaLabel(service: ServiceDetail, ctaState: CtaState, payDeposit: boolean): string {
  if (ctaState === "viewCourse") return "Not available";
  const verb = ctaState === "requestToBook" ? "Request to book" : "Book";
  if (service.free) return `${verb} — free`;
  if (service.deposit && payDeposit && service.deposit.amount) {
    return `${verb} · deposit ${service.deposit.amount}`;
  }
  if (!service.price) return verb;
  return `${verb} · ${service.priceFrom ? "from " : ""}${service.price}`;
}

export function ServiceBookingFlow({ service }: { service: ServiceDetail }) {
  const {
    days,
    nextWeek,
    prevWeek,
    jumpTo,
    nextAvailable,
    staffId,
    setStaffId,
    selectedSlot,
    setSelectedSlot,
    timeZoneLabel,
    displayTimeZone,
    customerCanChangeTimeZone,
    setDisplayTimeZone,
    course,
    offeredDays,
    sessions,
    hasMoreSessions,
    loadMoreSessions,
    participants,
    maxParticipants,
    setParticipants,
    payDeposit,
    setPayDeposit,
    addOnGroups,
    addOns,
    addOnsTotal,
    toggleAddOn,
    setAddOnQuantity,
    canSelectMore,
    formFields,
    values,
    setValue,
    ctaState,
    canBook,
    book,
    booking,
    confirmed,
    error,
  } = useBookingFlow(service);

  const [activeDay, setActiveDay] = useState<string | null>(null);

  const isCourse = service.type === "COURSE";
  const currentDay = days?.find((d) => d.dayKey === activeDay) ?? days?.[0] ?? null;
  const buckets = currentDay
    ? BUCKETS.map((b) => ({
        label: b.label,
        slots: currentDay.slots.filter((s) => b.test(hourOf(s))),
      })).filter((b) => b.slots.length > 0)
    : [];

  const pickDay = (dayKey: string) => {
    setActiveDay(dayKey);
    if (selectedSlot && selectedSlot.dayKey !== dayKey) setSelectedSlot(null);
  };

  if (confirmed) {
    const when = isCourse
      ? service.course?.startDate
        ? ` — starts ${fmtDate(service.course.startDate)}`
        : ""
      : selectedSlot
        ? ` — ${selectedSlot.dayKey} at ${selectedSlot.label}`
        : "";
    return (
      <div className="rounded-lg border border-border bg-secondary/60 p-8 text-center">
        <p className="text-xl font-semibold text-foreground">
          {ctaState === "requestToBook" ? "Request sent" : "You're booked"}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {service.name}
          {when}.{" "}
          {ctaState === "requestToBook"
            ? "You will hear back once the request is approved."
            : "A confirmation email is on its way."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-lg border border-border bg-background p-6 sm:p-8">
      {isCourse && (
        <div className="rounded-md border border-border bg-secondary/40 p-4 text-sm">
          <span className={sectionLabel}>Course schedule</span>
          {service.course?.startDate && (
            <p className="font-medium text-foreground">
              {fmtDate(service.course.startDate)}
              {service.course.endDate ? ` – ${fmtDate(service.course.endDate)}` : ""}
            </p>
          )}
          {offeredDays.length > 0 && (
            <p className="mt-1 text-muted-foreground">
              {offeredDays.map((d) => d.slice(0, 3)).join(", ")}
            </p>
          )}
          {course && course.spotsLeft != null && (
            <p className="mt-1 text-muted-foreground">
              {course.full
                ? "Full"
                : `${course.spotsLeft} spot${course.spotsLeft === 1 ? "" : "s"} left`}
            </p>
          )}
          {service.course?.ended && (
            <p className="mt-1 text-muted-foreground">This course has ended.</p>
          )}
        </div>
      )}

      {service.staff.length > 1 && !isCourse && (
        <div>
          <span className={sectionLabel}>Staff</span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={chipClass(staffId === undefined)}
              onClick={() => setStaffId(undefined)}
            >
              Anyone
            </button>
            {service.staff.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`${chipClass(staffId === m.id)} inline-flex items-center gap-2`}
                onClick={() => setStaffId(m.id)}
              >
                {m.imageUrl && (
                  <img
                    src={m.imageUrl}
                    alt=""
                    className="h-5 w-5 rounded-full object-cover"
                  />
                )}
                <span>{m.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {!isCourse && (
        <div>
          <span className={sectionLabel}>Pick a day</span>
          {days === null ? (
            <div className="flex gap-2" aria-busy="true">
              {Array.from({ length: 5 }, (_, i) => (
                <div
                  key={i}
                  className="h-16 w-[72px] animate-pulse rounded-md bg-secondary"
                />
              ))}
            </div>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Choose a day">
              <button
                type="button"
                onClick={prevWeek}
                className="w-[72px] shrink-0 rounded-md border border-border bg-background px-2 py-2.5 text-center text-xs font-medium text-foreground transition-colors hover:bg-secondary"
                aria-label="Previous week"
              >
                Earlier
              </button>
              {days.length === 0 && (
                <p className="self-center px-2 text-sm text-muted-foreground">
                  No times this week.{" "}
                  {nextAvailable && nextAvailable.length > 0 ? (
                    <button
                      type="button"
                      className="font-medium text-primary underline"
                      onClick={() => jumpTo(nextAvailable[0].dayKey)}
                    >
                      Next available: {nextAvailable[0].dayKey} at {nextAvailable[0].label}
                    </button>
                  ) : nextAvailable === null ? (
                    "Looking for the next available time…"
                  ) : (
                    "Try the next week."
                  )}
                </p>
              )}
              {days.map((day) => (
                <button
                  key={day.dayKey}
                  type="button"
                  aria-pressed={day.dayKey === currentDay?.dayKey}
                  className={dayTileClass(day.dayKey === currentDay?.dayKey)}
                  onClick={() => pickDay(day.dayKey)}
                >
                  <span className="block text-[11px] uppercase tracking-wide opacity-75">
                    {fmtDay(day.dayKey, { weekday: "short" })}
                  </span>
                  <span className="block text-lg font-semibold leading-tight">
                    {fmtDay(day.dayKey, { day: "numeric" })}
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={nextWeek}
                className="w-[72px] shrink-0 rounded-md border border-border bg-background px-2 py-2.5 text-center text-xs font-medium leading-tight text-foreground transition-colors hover:bg-secondary"
                aria-label="Next week"
              >
                More dates
              </button>
            </div>
          )}

          {currentDay && (
            <div className="mt-5">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-semibold text-foreground">
                  {fmtDay(currentDay.dayKey, {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
                <span className="text-xs text-muted-foreground">
                  {currentDay.slots.length}{" "}
                  {currentDay.slots.length === 1 ? "time" : "times"}
                  {timeZoneLabel ? ` · in ${timeZoneLabel}` : ""}
                </span>
              </div>

              {customerCanChangeTimeZone && (
                <p className="mb-3 text-xs text-muted-foreground">
                  <button
                    type="button"
                    className="underline"
                    onClick={() =>
                      setDisplayTimeZone(
                        displayTimeZone === "BUSINESS" ? "CUSTOMER" : "BUSINESS",
                      )
                    }
                  >
                    {displayTimeZone === "BUSINESS"
                      ? "Show in my time zone"
                      : "Show in the business time zone"}
                  </button>
                </p>
              )}

              <div className="space-y-4">
                {buckets.map((bucket) => (
                  <div key={bucket.label}>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {bucket.label}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {bucket.slots.map((slot) => (
                        <button
                          key={slot.key}
                          type="button"
                          disabled={!slot.bookable}
                          title={slot.location?.name || undefined}
                          className={chipClass(
                            selectedSlot?.key === slot.key,
                            !slot.bookable,
                          )}
                          onClick={() => setSelectedSlot(slot)}
                        >
                          {slot.label}
                          {!slot.bookable
                            ? slot.waitlistCapacity
                              ? " · Full, waitlist"
                              : " · Full"
                            : slot.remainingCapacity != null &&
                                slot.remainingCapacity <= 3
                              ? ` · ${slot.remainingCapacity} left`
                              : ""}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {sessions && sessions.length > 0 && (
        <div>
          <span className={sectionLabel}>Upcoming sessions</span>
          <ul className="space-y-1.5 text-sm text-foreground">
            {sessions.map((s) => (
              <li
                key={s.id}
                className={s.isCancelled ? "text-muted-foreground line-through" : ""}
              >
                {s.dayLabel} · {s.label}
                {s.staff.length > 0
                  ? ` · ${s.staff.map((m) => m.name).join(", ")}`
                  : ""}
                {s.isFullyBooked
                  ? " · Full"
                  : s.spotsLeft != null
                    ? ` · ${s.spotsLeft} left`
                    : ""}
              </li>
            ))}
          </ul>
          {hasMoreSessions && (
            <button
              type="button"
              className="mt-2 text-sm font-medium text-primary underline"
              onClick={() => void loadMoreSessions()}
            >
              More sessions
            </button>
          )}
        </div>
      )}

      {maxParticipants > 1 && (
        <label className="block max-w-md">
          <span className={sectionLabel}>Participants</span>
          <select
            value={participants}
            onChange={(e) => setParticipants(Number(e.target.value))}
            className={inputClass}
          >
            {Array.from({ length: maxParticipants }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      )}

      {addOnGroups.length > 0 && (
        <div className="space-y-4">
          {addOnGroups.map((g) => (
            <div key={g.id}>
              <span className={sectionLabel}>{g.prompt || g.name}</span>
              <div className="flex flex-wrap gap-2">
                {g.addOns.map((a) => {
                  const q = addOns[a.id] ?? 0;
                  const blocked = q === 0 && !canSelectMore(g.id);
                  return (
                    <span key={a.id} className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={blocked}
                        className={chipClass(q > 0, blocked)}
                        onClick={() => toggleAddOn(a.id)}
                      >
                        {a.name}
                        {a.price ? ` · ${a.price}` : ""}
                        {a.durationMinutes ? ` · +${a.durationMinutes} min` : ""}
                      </button>
                      {q > 0 && a.maxQuantity && a.maxQuantity > 1 && (
                        <select
                          value={q}
                          onChange={(e) =>
                            setAddOnQuantity(a.id, Number(e.target.value))
                          }
                          className="rounded-md border border-border bg-background px-2 py-1 text-sm"
                        >
                          {Array.from({ length: a.maxQuantity }, (_, i) => i + 1).map(
                            (n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ),
                          )}
                        </select>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
          {addOnsTotal && (
            <p className="text-sm text-muted-foreground">
              Add-ons: {addOnsTotal} (added at the venue)
            </p>
          )}
        </div>
      )}

      {service.deposit?.fullUpfrontAllowed && (
        <div>
          <span className={sectionLabel}>Payment</span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={chipClass(payDeposit)}
              onClick={() => setPayDeposit(true)}
            >
              Pay deposit
              {service.deposit.amount ? ` · ${service.deposit.amount}` : ""}
            </button>
            <button
              type="button"
              className={chipClass(!payDeposit)}
              onClick={() => setPayDeposit(false)}
            >
              Pay in full{service.price ? ` · ${service.price}` : ""}
            </button>
          </div>
        </div>
      )}

      <div className="grid max-w-lg gap-4">
        {formFields.map((f) => (
          <label key={f.target} className="block">
            <span className={sectionLabel}>
              {f.label}
              {f.required ? " *" : ""}
            </span>
            {f.options?.length ? (
              <select
                value={values[f.target] ?? ""}
                onChange={(e) => setValue(f.target, e.target.value)}
                className={inputClass}
              >
                <option value="">Choose…</option>
                {f.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={
                  f.type === "EMAIL"
                    ? "email"
                    : f.type === "PHONE"
                      ? "tel"
                      : f.type === "NUMBER"
                        ? "number"
                        : f.type === "URL"
                          ? "url"
                          : "text"
                }
                value={values[f.target] ?? ""}
                required={f.required}
                onChange={(e) => setValue(f.target, e.target.value)}
                className={inputClass}
              />
            )}
          </label>
        ))}
      </div>

      {error && (
        <p className="text-sm font-medium text-destructive" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={!canBook || booking}
        onClick={() => book().catch(() => {})}
        className="rounded-control bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {booking ? "Booking…" : ctaLabel(service, ctaState, payDeposit)}
      </button>
    </div>
  );
}

export default function ServiceDetailView({ slug }: { slug: string }) {
  const [state, setState] = useState<{
    slug: string;
    service: ServiceDetail | null;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchServiceBySlug(slug)
      .then((res) => {
        if (!cancelled) setState({ slug, service: res, error: null });
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            slug,
            service: null,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const service = state?.slug === slug ? state.service : undefined;
  const error = state?.slug === slug ? state.error : null;

  if (service === undefined) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-12 lg:px-10" aria-busy="true">
        <div className="h-5 w-32 animate-pulse rounded bg-secondary" />
        <div className="mt-4 h-10 w-2/3 animate-pulse rounded bg-secondary" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div className="aspect-[16/10] animate-pulse rounded-lg bg-secondary" />
          <div className="h-96 animate-pulse rounded-lg bg-secondary" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16 text-center">
        <p className="text-sm text-destructive" role="alert">
          Unable to load this service. {error}
        </p>
        <Link
          href="/services"
          className="mt-4 inline-block text-sm font-medium text-primary underline"
        >
          Back to services
        </Link>
      </div>
    );
  }

  if (service === null) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="text-2xl font-bold text-foreground">Service not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          It may have been hidden or removed from the booking catalog.
        </p>
        <Link
          href="/services"
          className="mt-6 inline-block rounded-control bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground no-underline"
        >
          Browse all services
        </Link>
      </div>
    );
  }

  const heroImg = imgAttrs(service.imageUrl, "(min-width: 1024px) 45vw, 100vw", 10 / 16);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 lg:px-10 lg:py-14">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground no-underline hover:text-foreground"
      >
        ← All services
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-control border border-border bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
              {TYPE_LABEL[service.type]}
            </span>
            {service.conferencing && (
              <span className="rounded-control border border-border bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">
                Online
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {service.name}
          </h1>

          {service.tagLine && (
            <p className="mt-3 text-base text-muted-foreground">{service.tagLine}</p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-4 border-y border-border py-4 text-sm">
            {service.durationLabel && (
              <span className="font-medium text-foreground">{service.durationLabel}</span>
            )}
            {service.price && (
              <span className="font-semibold text-foreground">
                {service.priceFrom ? "From " : ""}
                {service.price}
                {service.basePrice && (
                  <s className="ml-1.5 font-normal text-muted-foreground">
                    {service.basePrice}
                  </s>
                )}
              </span>
            )}
          </div>

          {service.imageUrl && (
            <div className="mt-6 max-h-[45vh] overflow-hidden rounded-lg border border-border bg-secondary">
              <img
                {...heroImg}
                alt={service.name}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          {service.description && (
            <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
              {service.description}
            </p>
          )}
        </div>

        <ServiceBookingFlow service={service} />
      </div>
    </div>
  );
}
