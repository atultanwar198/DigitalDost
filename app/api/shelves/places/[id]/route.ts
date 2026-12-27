import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getShelvesSupabaseAdmin } from "@/lib/shelves-supabase";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = await request.json();
    const update: Record<string, unknown> = {};

    if (body.name !== undefined) update.name = String(body.name).trim();
    if (body.country !== undefined) update.country = String(body.country).trim();
    if (body.image_url !== undefined) update.image_url = String(body.image_url).trim();
    if (body.status !== undefined) {
      update.status = body.status === "visited" ? "visited" : "bucket_list";
    }
    if (body.timezone !== undefined) update.timezone = String(body.timezone).trim();
    if (body.visited_at !== undefined) {
      update.visited_at = body.visited_at ? String(body.visited_at).slice(0, 10) : null;
    }
    if (body.notes !== undefined) update.notes = String(body.notes).trim();

    const supabase = getShelvesSupabaseAdmin();
    const { data, error } = await supabase
      .from("shelf_places")
      .update(update)
      .eq("id", id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ item: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database error" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const supabase = getShelvesSupabaseAdmin();
    const { error } = await supabase.from("shelf_places").delete().eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database error" },
      { status: 500 },
    );
  }
}
