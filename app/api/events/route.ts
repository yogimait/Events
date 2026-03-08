import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const city = searchParams.get("city");
  const keyword = searchParams.get("keyword");
  const status = searchParams.get("status");
  const dateFrom = searchParams.get("dateFrom");
  const dateTo = searchParams.get("dateTo");

  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("events")
    .select("*")
    .order("date_time", { ascending: true });

  if (city) {
    query = query.ilike("city", city);
  }

  if (status) {
    query = query.eq("status", status);
  } else {
    query = query.in("status", ["new", "updated", "imported"]);
  }

  if (keyword) {
    const term = `%${keyword}%`;
    query = query.or(
      `title.ilike.${term},venue_name.ilike.${term},description.ilike.${term}`
    );
  }

  if (dateFrom) {
    query = query.gte("date_time", dateFrom);
  }

  if (dateTo) {
    query = query.lte("date_time", dateTo);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json(
      { error: error.message },
      {
        status: 500,
      }
    );
  }

  return NextResponse.json({ events: data ?? [] });
}

