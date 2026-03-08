'use client';

import { format } from "date-fns";
import type { EventRecord } from "@/types/event";
import { useState } from "react";
import { EmailModal } from "./EmailModal";

type Props = {
  event: EventRecord;
};

export function EventCard({ event }: Props) {
  const [showModal, setShowModal] = useState(false);

  const dateLabel = (() => {
    try {
      return format(new Date(event.date_time), "EEE, dd MMM yyyy, p");
    } catch {
      return event.date_time;
    }
  })();

  const ticketUrl = event.source_url;

  return (
    <>
      <article className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950">
        {event.image_url && (
          <div className="h-44 w-full overflow-hidden bg-zinc-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={event.image_url}
              alt={event.title}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
        )}

        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-base font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
              {event.title}
            </h2>
            {event.status === "updated" && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-100">
                Updated
              </span>
            )}
            {event.status === "new" && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-100">
                New
              </span>
            )}
          </div>

          <div className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
            <p className="font-medium">{dateLabel}</p>
            {event.venue_name && (
              <p>
                {event.venue_name}
                {event.city ? ` · ${event.city}` : ""}
              </p>
            )}
            {event.venue_address && (
              <p className="line-clamp-1 text-zinc-500">
                {event.venue_address}
              </p>
            )}
          </div>

          {event.description && (
            <p className="line-clamp-3 text-xs text-zinc-600 dark:text-zinc-400">
              {event.description}
            </p>
          )}

          <div className="mt-auto flex items-center justify-between pt-2 text-xs text-zinc-500">
            <span>
              Source:{" "}
              <span className="font-medium text-zinc-700 dark:text-zinc-200">
                {event.source_website ?? "Event website"}
              </span>
            </span>
            {event.category && event.category.length > 0 && (
              <span className="truncate">
                {event.category.slice(0, 2).join(" · ")}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="mt-3 inline-flex items-center justify-center rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            GET TICKETS
          </button>
        </div>
      </article>

      <EmailModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        eventId={event.id}
        eventTitle={event.title}
        ticketUrl={ticketUrl}
      />
    </>
  );
}

