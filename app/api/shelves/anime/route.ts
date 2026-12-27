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
      .from("shelf_anime")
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
    const kind = body.kind === "manga" ? "manga" : "anime";
    const episodes =
      body.episodes === "" || body.episodes === null || body.episodes === undefined
        ? null
        : Math.round(Number(body.episodes));
    const season =
      body.season === "" || body.season === null || body.season === undefined
        ? null
        : Math.round(Number(body.season));
    const status = String(body.status ?? "watching").trim();
    const notes = String(body.notes ?? "").trim();
    const spine_color = String(body.spine_color ?? "#f3ede1").trim();
    const accent_color = String(body.accent_color ?? "#c94c38").trim();

    if (!title) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    const supabase = getShelvesSupabaseAdmin();
    const { data, error } = await supabase
      .from("shelf_anime")
      .insert({
        title,
        kind,
        episodes,
        season,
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
