import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getShelvesSupabaseAdmin } from "@/lib/shelves-supabase";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    const supabase = getShelvesSupabaseAdmin();
    const { data, error } = await supabase
      .from("shelf_movies")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ items: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database error" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const runtime_or_ep = String(body.runtime_or_ep ?? "").trim();
    const release_year =
      body.release_year === "" || body.release_year === null || body.release_year === undefined
        ? null
        : Math.round(Number(body.release_year));
    const status = String(body.status ?? "watched").trim();
    const notes = String(body.notes ?? "").trim();
    const spine_color = String(body.spine_color ?? "#243449").trim();
    const accent_color = String(body.accent_color ?? "#e0ad48").trim();

    if (!title) {
      return NextResponse.json({ error: "Movie title is required." }, { status: 400 });
    }

    const supabase = getShelvesSupabaseAdmin();
    const { data, error } = await supabase
      .from("shelf_movies")
      .insert({
        title,
        runtime_or_ep,
        release_year,
        status,
        notes,
        spine_color,
        accent_color,
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ item: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database error" },
      { status: 500 },
    );
  }
}
