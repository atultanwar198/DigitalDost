import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";
import { parseSleepRecordInput } from "@/lib/sleep";

export const runtime = "nodejs";

const sleepColumns =
  "id, record_date, sleep_start, wake_time, sleep_quality, extra_sleep_minutes, created_at, updated_at";

function getDatabaseErrorMessage(error: unknown, fallback: string) {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error.code === "42P01" ||
      error.code === "42703" ||
      error.code === "PGRST204" ||
      error.code === "PGRST205")
  ) {
    return "Sleep records are not set up yet. Run the updated supabase/schema.sql in your Supabase SQL Editor, then reload this page.";
  }
  return fallback;
}

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  try {
    const { data, error } = await getSupabase()
      .from("sleep_records")
      .select(sleepColumns)
      .order("record_date", { ascending: false })
      .limit(30);
    if (error) throw error;
    return NextResponse.json({ records: data });
  } catch (error) {
    console.error("Could not load sleep records:", error);
    return NextResponse.json(
      {
        error: getDatabaseErrorMessage(
          error,
          "Couldn't load your sleep records.",
        ),
      },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = parseSleepRecordInput(body);
  if (!parsed.valid) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const { data, error } = await getSupabase()
      .from("sleep_records")
      .upsert(
        {
          record_date: parsed.input.recordDate,
          sleep_start: parsed.input.sleepStart,
          wake_time: parsed.input.wakeTime,
          sleep_quality: parsed.input.sleepQuality,
          extra_sleep_minutes: parsed.input.extraSleepMinutes,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "record_date" },
      )
      .select(sleepColumns)
      .single();
    if (error) throw error;
    return NextResponse.json({ record: data }, { status: 200 });
  } catch (error) {
    console.error("Could not save sleep record:", error);
    return NextResponse.json(
      {
        error: getDatabaseErrorMessage(
          error,
          "Couldn't save this sleep record.",
        ),
      },
      { status: 503 },
    );
  }
}
