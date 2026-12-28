import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getShelvesSupabaseAdmin } from "@/lib/shelves-supabase";
import { getPlaceImageUrl, uploadPlaceImage } from "@/lib/shelf-place-images";
import { readPlaceForm } from "@/lib/shelf-place-form";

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
    const items = await Promise.all(
      (data ?? []).map(async (item) => ({
        ...item,
        image_url: await getPlaceImageUrl(supabase, item.image_url),
      })),
    );
    return NextResponse.json({ items });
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
    const form = await readPlaceForm(request);
    const photo = form.get("image");
    if (photo !== null && !(photo instanceof File)) {
      return NextResponse.json({ error: "The selected photo is invalid." }, { status: 400 });
    }

    const name = String(form.get("name") ?? "").trim();
    const country = String(form.get("country") ?? "").trim();
    const status = form.get("status") === "visited" ? "visited" : "bucket_list";
    const timezone = String(form.get("timezone") ?? "Asia/Kolkata").trim();
    const visited_at = form.get("visited_at")
      ? String(form.get("visited_at")).slice(0, 10)
      : null;
    const notes = String(form.get("notes") ?? "").trim();

    if (!name) {
      return NextResponse.json(
        { error: "Place name is required." },
        { status: 400 },
      );
    }

    const supabase = getShelvesSupabaseAdmin();
    const image_url = photo ? await uploadPlaceImage(supabase, photo) : "";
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

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({
      item: { ...data, image_url: await getPlaceImageUrl(supabase, data.image_url) },
    }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database error" },
      { status: 500 },
    );
  }
}
