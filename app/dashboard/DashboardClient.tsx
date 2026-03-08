'use client';

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import type { EventRecord, EventStatus } from "@/types/event";

type Filters = {
  city: string;
  keyword: string;
  dateFrom: string;
  dateTo: string;
  status: EventStatus | "all";
};

type Props = {
  adminEmail: string;
};

const initialFilters: Filters = {
  city: "Sydney",
  keyword: "",
  dateFrom: "",
  dateTo: "",
  status: "all",
};

export function DashboardClient({ adminEmail }: Props) {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [importingId, setImportingId] = useState<string | null>(null);

  async function loadEvents(activeFilters: Filters) {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();

    if (activeFilters.city) params.set("city", activeFilters.city);
    if (activeFilters.keyword) params.set("keyword", activeFilters.keyword);
    if (activeFilters.dateFrom) params.set("dateFrom", activeFilters.dateFrom);
    if (activeFilters.dateTo) params.set("dateTo", activeFilters.dateTo);
    if (activeFilters.status !== "all") {
      params.set("status", activeFilters.status);
    }

    try {
      const res = await fetch(`/api/events?${params.toString()}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to load events.");
      }
      const data = await res.json();
      setEvents(data.events ?? []);
      if (!selectedId && data.events?.length) {
        setSelectedId(data.events[0].id);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load events.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents(initialFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFilterChange<K extends keyof Filters>(
    key: K,
    value: Filters[K]
  ) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleApplyFilters(e: React.FormEvent) {
    e.preventDefault();
    loadEvents(filters);
  }

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedId) ?? events[0],
    [events, selectedId]
  );

  async function handleImport(eventId: string) {
    setImportingId(eventId);
    try {
      const importNotes =
        typeof window !== "undefined"
          ? window.prompt("Optional admin notes for this import:", "") ?? ""
          : "";

      const res = await fetch("/api/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          eventId,
          importNotes: importNotes || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to import event.");
      }

      await loadEvents(filters);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to import event.";
      console.error(message);
    } finally {
      setImportingId(null);
    }
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Admin dashboard
          </h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Review scraped events, filter by city, keywords, date and status,
            and import approved events into the platform.
          </p>
        </div>
        <div className="text-right text-xs text-zinc-500 dark:text-zinc-400">
          <p>Signed in as</p>
          <p className="font-medium text-zinc-700 dark:text-zinc-200">
            {adminEmail}
          </p>
        </div>
      </header>

      <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
        <form
          className="flex flex-wrap items-end gap-3 text-xs"
          onSubmit={handleApplyFilters}
        >
          <div className="flex flex-col gap-1">
            <label
              htmlFor="dash-filter-city"
              className="font-medium text-zinc-700 dark:text-zinc-200"
            >
              City
            </label>
            <input
              id="dash-filter-city"
              type="text"
              value={filters.city}
              onChange={(e) => handleFilterChange("city", e.target.value)}
              className="w-32 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/20"
              placeholder="Sydney"
            />
          </div>

          <div className="flex min-w-[180px] flex-1 flex-col gap-1">
            <label
              htmlFor="dash-filter-keyword"
              className="font-medium text-zinc-700 dark:text-zinc-200"
            >
              Keyword
            </label>
            <input
              id="dash-filter-keyword"
              type="text"
              value={filters.keyword}
              onChange={(e) => handleFilterChange("keyword", e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/20"
              placeholder="Title, venue, description"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="dash-filter-from"
              className="font-medium text-zinc-700 dark:text-zinc-200"
            >
              From
            </label>
            <input
              id="dash-filter-from"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
              className="w-40 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/20"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="dash-filter-to"
              className="font-medium text-zinc-700 dark:text-zinc-200"
            >
              To
            </label>
            <input
              id="dash-filter-to"
              type="date"
              value={filters.dateTo}
              onChange={(e) => handleFilterChange("dateTo", e.target.value)}
              className="w-40 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/20"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="dash-filter-status"
              className="font-medium text-zinc-700 dark:text-zinc-200"
            >
              Status
            </label>
            <select
              id="dash-filter-status"
              value={filters.status}
              onChange={(e) =>
                handleFilterChange(
                  "status",
                  e.target.value as Filters["status"]
                )
              }
              className="w-32 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/20"
            >
              <option value="all">All</option>
              <option value="new">New</option>
              <option value="updated">Updated</option>
              <option value="inactive">Inactive</option>
              <option value="imported">Imported</option>
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Apply filters
          </button>
        </form>
      </section>

      <section className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="flex min-h-[280px] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="border-b border-zinc-200 px-4 py-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            Events
          </div>
          <div className="flex-1 overflow-auto">
            {loading && (
              <p className="p-4 text-xs text-zinc-600 dark:text-zinc-400">
                Loading events...
              </p>
            )}
            {error && !loading && (
              <p className="p-4 text-xs font-medium text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
            {!loading && !error && events.length === 0 && (
              <p className="p-4 text-xs text-zinc-600 dark:text-zinc-400">
                No events match the selected filters.
              </p>
            )}
            {!loading && !error && events.length > 0 && (
              <table className="min-w-full text-left text-xs">
                <thead className="sticky top-0 z-10 border-b border-zinc-200 bg-zinc-50/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
                  <tr>
                    <th className="px-3 py-2 font-medium text-zinc-500">
                      Title
                    </th>
                    <th className="px-3 py-2 font-medium text-zinc-500">
                      Date
                    </th>
                    <th className="px-3 py-2 font-medium text-zinc-500">
                      Venue
                    </th>
                    <th className="px-3 py-2 font-medium text-zinc-500">
                      Source
                    </th>
                    <th className="px-3 py-2 font-medium text-zinc-500">
                      Status
                    </th>
                    <th className="px-3 py-2 font-medium text-zinc-500">
                      Imported
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => {
                    const isSelected = event.id === selectedEvent?.id;
                    const dateLabel = (() => {
                      try {
                        return format(
                          new Date(event.date_time),
                          "dd MMM yyyy"
                        );
                      } catch {
                        return event.date_time;
                      }
                    })();

                    return (
                      <tr
                        key={event.id}
                        className={`cursor-pointer border-b border-zinc-100 text-xs last:border-b-0 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900 ${
                          isSelected
                            ? "bg-zinc-50 dark:bg-zinc-900"
                            : "bg-transparent"
                        }`}
                        onClick={() => setSelectedId(event.id)}
                      >
                        <td className="max-w-[220px] px-3 py-2 text-zinc-900 dark:text-zinc-50">
                          <span className="line-clamp-2">{event.title}</span>
                        </td>
                        <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                          {dateLabel}
                        </td>
                        <td className="max-w-[160px] px-3 py-2 text-zinc-600 dark:text-zinc-400">
                          <span className="line-clamp-2">
                            {event.venue_name}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                          {event.source_website ?? "N/A"}
                        </td>
                        <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                          {event.status}
                        </td>
                        <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                          {event.imported ? "Yes" : "No"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="flex min-h-[280px] flex-col rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mb-3 border-b border-zinc-200 pb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            Event preview
          </div>
          {!selectedEvent && (
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Select an event from the table to see full details.
            </p>
          )}
          {selectedEvent && (
            <div className="flex flex-1 flex-col gap-3 text-sm text-zinc-700 dark:text-zinc-200">
              <div>
                <h2 className="text-base font-semibold leading-snug">
                  {selectedEvent.title}
                </h2>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {(() => {
                    try {
                      return format(
                        new Date(selectedEvent.date_time),
                        "EEE, dd MMM yyyy, p"
                      );
                    } catch {
                      return selectedEvent.date_time;
                    }
                  })()}
                </p>
              </div>

              <div className="space-y-1 text-xs">
                {selectedEvent.venue_name && (
                  <p>
                    <span className="font-medium">Venue:</span>{" "}
                    {selectedEvent.venue_name}
                  </p>
                )}
                {selectedEvent.venue_address && (
                  <p>
                    <span className="font-medium">Address:</span>{" "}
                    {selectedEvent.venue_address}
                  </p>
                )}
                {selectedEvent.city && (
                  <p>
                    <span className="font-medium">City:</span>{" "}
                    {selectedEvent.city}
                  </p>
                )}
                <p>
                  <span className="font-medium">Source:</span>{" "}
                  {selectedEvent.source_website ?? "Event website"}
                </p>
                <p>
                  <span className="font-medium">Status:</span>{" "}
                  {selectedEvent.status}
                </p>
                <p>
                  <span className="font-medium">Imported:</span>{" "}
                  {selectedEvent.imported ? "Yes" : "No"}
                </p>
              </div>

              {selectedEvent.category && selectedEvent.category.length > 0 && (
                <div className="text-xs">
                  <p className="font-medium">Categories</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {selectedEvent.category.map((cat) => (
                      <span
                        key={cat}
                        className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedEvent.description && (
                <div className="text-xs">
                  <p className="font-medium">Description</p>
                  <p className="mt-1 whitespace-pre-line text-zinc-600 dark:text-zinc-300">
                    {selectedEvent.description}
                  </p>
                </div>
              )}

              <div className="mt-auto flex items-center justify-between pt-4 text-xs">
                <a
                  href={selectedEvent.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-900 underline-offset-2 hover:underline dark:text-zinc-100"
                >
                  Open original event page
                </a>
                <button
                  type="button"
                  onClick={() => handleImport(selectedEvent.id)}
                  disabled={importingId === selectedEvent.id}
                  className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {selectedEvent.imported
                    ? "Imported"
                    : importingId === selectedEvent.id
                    ? "Importing..."
                    : "Import to platform"}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

