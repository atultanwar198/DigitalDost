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
      .from("shelf_places")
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
    const name = String(body.name ?? "").trim();
    const country = String(body.country ?? "").trim();
    const image_url = String(body.image_url ?? "").trim();
    const status = body.status === "visited" ? "visited" : "bucket_list";
    const timezone = String(body.timezone ?? "Asia/Kolkata").trim();
    const visited_at = body.visited_at ? String(body.visited_at).slice(0, 10) : null;
    const notes = String(body.notes ?? "").trim();

    if (!name || !image_url) {
      return NextResponse.json(
        { error: "Place name and image URL are required." },
        { status: 400 },
      );
    }

    const supabase = getShelvesSupabaseAdmin();
    const { data, error } = await supabase
      .from("shelf_places")
      .insert({
        name,
        country,
        image_url,
        status,
        timezone,
        visited_at,
        notes,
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
