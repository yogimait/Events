import axios from "axios";
import * as cheerio from "cheerio";
import { createSupabaseAdminClient } from "./supabase/admin";

type ScrapedEvent = {
  title: string;
  description: string;
  dateTime: string;
  venueName: string;
  venueAddress: string;
  city: string;
  category: string[];
  imageUrl: string | null;
  sourceWebsite: string;
  sourceUrl: string;
};

function eventsAreDifferent(a: ScrapedEvent, b: ScrapedEvent) {
  return (
    a.title !== b.title ||
    a.description !== b.description ||
    a.dateTime !== b.dateTime ||
    a.venueName !== b.venueName ||
    a.venueAddress !== b.venueAddress ||
    a.city !== b.city ||
    a.imageUrl !== b.imageUrl ||
    a.category.join(",") !== b.category.join(",")
  );
}

async function scrapeCityEvents(city: string): Promise<ScrapedEvent[]> {
  const url = `https://www.timeout.com/${city}/things-to-do`;
  const response = await axios.get(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
    },
  });
  const $ = cheerio.load(response.data);
  
  const events: ScrapedEvent[] = [];
  

  $("article").each((_, el) => {
    const title = $(el).find("h3").first().text().trim();
    if (!title) return;

    const description =
      $(el).find("[data-test='description']").first().text().trim() ||
      "";

    const dateText =
      $(el).find("[data-test='date']").first().text().trim() || "";

    const venueName =
      $(el).find("[data-test='venue-name']").first().text().trim() || "";

    const venueAddress =
      $(el).find("[data-test='address']").first().text().trim() || "";

    const imageUrl =
      $(el).find("img").attr("src") ||
      $(el).find("img").attr("data-src") ||
      null;

    const link =
      $(el).find("a").first().attr("href") ||
      "https://www.timeout.com/sydney/things-to-do";

    const categoryText =
      $(el).find("[data-test='category']").first().text().trim() || "";

    const categories = categoryText
      ? categoryText.split(",").map((c) => c.trim())
      : [];

    // const parsedDate = dateText || new Date().toISOString();
    const parsedDate = new Date().toISOString().split(".")[0] + "Z";

    events.push({
      title,
      description,
      dateTime: parsedDate,
      venueName,
      venueAddress,
      city: city,
      category: categories,
      imageUrl,
      sourceWebsite: "timeout.com",
      sourceUrl: link.startsWith("http")
        ? link
        : `https://www.timeout.com${link}`,
    });
  });
  console.log("Scraped events:", events.length);

  return events;
}

export async function runScraper(city: string) {
  const supabase = createSupabaseAdminClient();

  const scraped = await scrapeCityEvents(city);
  const now = new Date().toISOString();

  const sourceUrls = [...new Set(scraped.map((e) => e.sourceUrl))];
  if (sourceUrls.length === 0) {
    console.log("No events to process");
    return;
  }

  const { data: existing, error: existingError } = await supabase
    .from("events")
    .select(
      "id,title,description,date_time,venue_name,venue_address,city,category,image_url,source_website,source_url,status"
    )
    .in("source_url", sourceUrls);

    if (existingError) {
      console.error("Existing query error:", existingError);
      throw existingError;
    }

  const existingByUrl = new Map<
    string,
    {
      id: string;
      title: string;
      description: string;
      date_time: string;
      venue_name: string;
      venue_address: string;
      city: string;
      category: string[] | null;
      image_url: string | null;
      source_website: string;
      source_url: string;
      status: string;
    }
  >();

  (existing ?? []).forEach((e) => existingByUrl.set(e.source_url, e));

  type NewEventRow = {
    title: string;
    description: string;
    date_time: string;
    venue_name: string;
    venue_address: string;
    city: string;
    category: string[];
    image_url: string | null;
    source_website: string;
    source_url: string;
    status: string;
    imported: boolean;
    imported_at: string | null;
    imported_by: string | null;
    import_notes: string | null;
    last_scraped_at: string;
  };

  type UpdatedEventRow =
    | {
        id: string;
        title: string;
        description: string;
        date_time: string;
        venue_name: string;
        venue_address: string;
        city: string;
        category: string[];
        image_url: string | null;
        status: string;
        last_scraped_at: string;
      }
    | {
        id: string;
        last_scraped_at: string;
      };

  const newEvents: NewEventRow[] = [];
  const updatedEvents: UpdatedEventRow[] = [];

  for (const ev of scraped) {
    const matched = existingByUrl.get(ev.sourceUrl);

    if (!matched) {
      newEvents.push({
        title: ev.title,
        description: ev.description,
        date_time: ev.dateTime,
        venue_name: ev.venueName,
        venue_address: ev.venueAddress,
        city: ev.city,
        category: Array.isArray(ev.category) ? ev.category : [],
        image_url: ev.imageUrl,
        source_website: ev.sourceWebsite,
        source_url: ev.sourceUrl,
        status: "new",
        imported: false,
        imported_at: null,
        imported_by: null,
        import_notes: null,
        last_scraped_at: now,
      });
      continue;
    }

    const normalisedExisting: ScrapedEvent = {
      title: matched.title,
      description: matched.description,
      dateTime: matched.date_time,
      venueName: matched.venue_name,
      venueAddress: matched.venue_address,
      city: matched.city,
      category: matched.category ?? [],
      imageUrl: matched.image_url,
      sourceWebsite: matched.source_website,
      sourceUrl: matched.source_url,
    };

    if (eventsAreDifferent(ev, normalisedExisting)) {
      updatedEvents.push({
        id: matched.id,
        title: ev.title,
        description: ev.description,
        date_time: ev.dateTime,
        venue_name: ev.venueName,
        venue_address: ev.venueAddress,
        city: ev.city,
        category: Array.isArray(ev.category) ? ev.category : [],
        image_url: ev.imageUrl,
        status: "updated",
        last_scraped_at: now,
      });
    } else {
      updatedEvents.push({
        id: matched.id,
        last_scraped_at: now,
      });
    }
  }

  console.log("New events to insert:", newEvents.length);
  console.log("Updated events to update:", updatedEvents.length);

  if (newEvents.length > 0) {
    const { data, error } = await supabase
      .from("events")
      .insert(newEvents)
      .select();
  
    if (error) {
      console.error("Supabase insert error:", error.message);
      throw error;
    }
  
    console.log("Inserted rows:", data?.length);
  }

  for (const ev of updatedEvents) {
    const { id, ...rest } = ev;
  
    const { error } = await supabase
      .from("events")
      .update(rest)
      .eq("id", id);
  
    if (error) {
      console.error("Update error:", error.message);
      throw error;
    }
  }

  const { data: allKnown, error: allKnownError } = await supabase
  .from("events")
  .select("id, source_url, status")
  .eq("source_website", "timeout.com");

  if (allKnownError) {
    throw allKnownError;
  }

  const inactiveIds: string[] = [];

  (allKnown ?? []).forEach((e) => {
    if (!sourceUrls.includes(e.source_url)) {
      inactiveIds.push(e.id);
    }
  });

  if (inactiveIds.length > 0) {
    const { error: inactiveError } = await supabase
      .from("events")
      .update({ status: "inactive" })
      .in("id", inactiveIds);

    if (inactiveError) {
      throw inactiveError;
    }
  }
}

