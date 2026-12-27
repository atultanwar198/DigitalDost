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

    if (body.title !== undefined) update.title = String(body.title).trim();
    if (body.pages !== undefined) update.pages = Math.round(Number(body.pages));
    if (body.started_at !== undefined) update.started_at = String(body.started_at).slice(0, 10);
    if (body.info !== undefined) update.info = String(body.info).trim();
    if (body.spine_color !== undefined) update.spine_color = String(body.spine_color).trim();

    const supabase = getShelvesSupabaseAdmin();
    const { data, error } = await supabase
      .from("shelf_books")
      .update(update)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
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
    const { error } = await supabase.from("shelf_books").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database error" },
      { status: 500 },
    );
  }
}
