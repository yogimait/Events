import { NextRequest, NextResponse } from "next/server";
import { runScraper } from "@/lib/scraper";

export async function POST(req: NextRequest) {
  const secret = process.env.SCRAPER_SECRET;

  if (secret) {
    const header = req.headers.get("x-scraper-secret");
    if (!header || header !== secret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const cities = ["sydney", "london", "melbourne"];

    for (const city of cities) {
      await runScraper(city);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to run scraper";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
