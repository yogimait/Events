export type EventStatus = "new" | "updated" | "inactive" | "imported";

export type EventRecord = {
  id: string;
  title: string;
  description: string | null;
  date_time: string;
  venue_name: string | null;
  venue_address: string | null;
  city: string | null;
  category: string[] | null;
  image_url: string | null;
  source_website: string | null;
  source_url: string;
  status: EventStatus;
  imported: boolean;
  imported_at: string | null;
  imported_by: string | null;
  import_notes: string | null;
  last_scraped_at: string | null;
};

