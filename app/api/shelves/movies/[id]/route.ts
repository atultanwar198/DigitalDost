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
    if (body.runtime_or_ep !== undefined) update.runtime_or_ep = String(body.runtime_or_ep).trim();
    if (body.release_year !== undefined) {
      update.release_year =
        body.release_year === "" || body.release_year === null
          ? null
          : Math.round(Number(body.release_year));
    }
    if (body.status !== undefined) update.status = String(body.status).trim();
    if (body.notes !== undefined) update.notes = String(body.notes).trim();
    if (body.spine_color !== undefined) update.spine_color = String(body.spine_color).trim();
    if (body.accent_color !== undefined) update.accent_color = String(body.accent_color).trim();

    const supabase = getShelvesSupabaseAdmin();
    const { data, error } = await supabase
      .from("shelf_movies")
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
    const { error } = await supabase.from("shelf_movies").delete().eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database error" },
      { status: 500 },
    );
  }
}
