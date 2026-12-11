import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json(
      { error: "Sign in to continue." },
      { status: 401 },
    );
  }

  try {
    const { data, error } = await getSupabase()
      .from("reminders")
      .select("id, title, notes, remind_at, is_done, created_at")
      .order("is_done", { ascending: true })
      .order("remind_at", { ascending: true });
    if (error) throw error;
    return NextResponse.json({ reminders: data });
  } catch (error) {
    console.error("Could not load reminders:", error);
    return NextResponse.json(
      { error: "Couldn't load reminders. Check your Supabase setup." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json(
      { error: "Sign in to continue." },
      { status: 401 },
    );
  }

  let body: { title?: unknown; notes?: unknown; remindAt?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  const remindAt =
    typeof body.remindAt === "string" ? new Date(body.remindAt) : null;

  if (!title || title.length > 120) {
    return NextResponse.json(
      { error: "Add a title (up to 120 characters)." },
      { status: 400 },
    );
  }
  if (notes.length > 1000) {
    return NextResponse.json(
      { error: "Notes must be 1,000 characters or fewer." },
      { status: 400 },
    );
  }
  if (!remindAt || Number.isNaN(remindAt.getTime())) {
    return NextResponse.json(
      { error: "Choose a valid date and time." },
      { status: 400 },
    );
  }

  try {
    const { data, error } = await getSupabase()
      .from("reminders")
      .insert({
        title,
        notes: notes || null,
        remind_at: remindAt.toISOString(),
      })
      .select("id, title, notes, remind_at, is_done, created_at")
      .single();
    if (error) throw error;
    return NextResponse.json({ reminder: data }, { status: 201 });
  } catch (error) {
    console.error("Could not create reminder:", error);
    return NextResponse.json(
      { error: "Couldn't save the reminder. Check your Supabase setup." },
      { status: 503 },
    );
  }
}
