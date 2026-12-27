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
      .from("shelf_books")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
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
    const pages = Number(body.pages);
    const started_at = String(body.started_at ?? "").slice(0, 10);
    const info = String(body.info ?? "").trim();
    const spine_color = String(body.spine_color ?? "#48665a").trim();

    if (!title || !Number.isFinite(pages) || pages < 1 || !started_at) {
      return NextResponse.json(
        { error: "Title, valid page count, and start date are required." },
        { status: 400 },
      );
    }

    const supabase = getShelvesSupabaseAdmin();
    const { data, error } = await supabase
      .from("shelf_books")
      .insert({ title, pages: Math.round(pages), started_at, info, spine_color })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ item: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database error" },
      { status: 500 },
    );
  }
}
