'use client';

import { useEffect, useState } from "react";
import { formatISO } from "date-fns";
import type { EventRecord, EventStatus } from "@/types/event";
import { EventCard } from "@/components/EventCard";

type Filters = {
  city: string;
  keyword: string;
  dateFrom: string;
  dateTo: string;
  status: EventStatus | "all";
};

const initialFilters: Filters = {
  city: "Sydney",
  keyword: "",
  dateFrom: "",
  dateTo: "",
  status: "all",
};

export function EventsPageClient() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(initialFilters);

  async function loadEvents(activeFilters: Filters) {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();

    if (activeFilters.city) params.set("city", activeFilters.city);
    if (activeFilters.keyword) params.set("keyword", activeFilters.keyword);
    if (activeFilters.dateFrom) {
      params.set(
        "dateFrom",
        formatISO(new Date(activeFilters.dateFrom), { representation: "complete" })
      );
    }
    if (activeFilters.dateTo) {
      params.set(
        "dateTo",
        formatISO(new Date(activeFilters.dateTo), { representation: "complete" })
      );
    }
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

  return (
    <div className="flex w-full flex-col gap-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Sydney events
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Automatically aggregated events from public sources. Use the filters
          to quickly find something that suits you.
        </p>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
        <form
          className="flex flex-wrap items-end gap-3 text-xs"
          onSubmit={handleApplyFilters}
        >
          <div className="flex flex-col gap-1">
            <label
              htmlFor="filter-city"
              className="font-medium text-zinc-700 dark:text-zinc-200"
            >
              City
            </label>
            <input
              id="filter-city"
              type="text"
              value={filters.city}
              onChange={(e) => handleFilterChange("city", e.target.value)}
              className="w-32 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/20"
              placeholder="Sydney"
            />
          </div>

          <div className="flex min-w-[180px] flex-1 flex-col gap-1">
            <label
              htmlFor="filter-keyword"
              className="font-medium text-zinc-700 dark:text-zinc-200"
            >
              Keyword
            </label>
            <input
              id="filter-keyword"
              type="text"
              value={filters.keyword}
              onChange={(e) => handleFilterChange("keyword", e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/20"
              placeholder="Title, venue, description"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="filter-from"
              className="font-medium text-zinc-700 dark:text-zinc-200"
            >
              From
            </label>
            <input
              id="filter-from"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
              className="w-40 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/20"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="filter-to"
              className="font-medium text-zinc-700 dark:text-zinc-200"
            >
              To
            </label>
            <input
              id="filter-to"
              type="date"
              value={filters.dateTo}
              onChange={(e) => handleFilterChange("dateTo", e.target.value)}
              className="w-40 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/20"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="filter-status"
              className="font-medium text-zinc-700 dark:text-zinc-200"
            >
              Status
            </label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(e) =>
                handleFilterChange("status", e.target.value as Filters["status"])
              }
              className="w-32 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/20"
            >
              <option value="all">All</option>
              <option value="new">New</option>
              <option value="updated">Updated</option>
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

      <section className="flex-1">
        {loading && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Loading events...
          </p>
        )}
        {error && !loading && (
          <p className="text-sm font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        {!loading && !error && events.length === 0 && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No events found for the selected filters.
          </p>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

