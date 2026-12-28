import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getShelvesSupabaseAdmin } from "@/lib/shelves-supabase";
import { getPlaceImageUrl, uploadPlaceImage } from "@/lib/shelf-place-images";
import { readPlaceForm } from "@/lib/shelf-place-form";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const form = await readPlaceForm(request);
    const photo = form.get("image");
    if (photo !== null && !(photo instanceof File)) {
      return NextResponse.json({ error: "The selected photo is invalid." }, { status: 400 });
    }
    const update: Record<string, unknown> = {};

    if (form.has("name")) update.name = String(form.get("name")).trim();
    if (form.has("country")) update.country = String(form.get("country")).trim();
    if (form.has("status")) {
      update.status = form.get("status") === "visited" ? "visited" : "bucket_list";
    }
    if (form.has("timezone")) update.timezone = String(form.get("timezone")).trim();
    if (form.has("visited_at")) {
      update.visited_at = form.get("visited_at")
        ? String(form.get("visited_at")).slice(0, 10)
        : null;
    }
    if (form.has("notes")) update.notes = String(form.get("notes")).trim();

    const supabase = getShelvesSupabaseAdmin();
    if (photo) update.image_url = await uploadPlaceImage(supabase, photo);
    const { data, error } = await supabase
      .from("shelf_places")
      .update(update)
      .eq("id", id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({
      item: { ...data, image_url: await getPlaceImageUrl(supabase, data.image_url) },
    });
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
