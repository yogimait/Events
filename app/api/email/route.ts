import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const leadSchema = z.object({
  email: z.string().email(),
  consent: z.boolean(),
  eventId: z.string().uuid(),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  const parsed = leadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { email, consent, eventId } = parsed.data;

  if (!consent) {
    return NextResponse.json(
      { error: "Consent is required" },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.from("leads").insert({
    email,
    consent,
    event_id: eventId,
  });

  if (error) {
    return NextResponse.json(
      { error: error.message },
      {
        status: 500,
      }
    );
  }

  return NextResponse.json({ ok: true });
}

