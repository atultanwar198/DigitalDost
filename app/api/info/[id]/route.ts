import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";
import { parseImportantInfoInput } from "@/lib/important-info";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

const infoColumns =
  "id, title, category, details, important_date, created_at, updated_at";
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getRecordId(context: RouteContext) {
  const { id } = await context.params;
  return uuidPattern.test(id) ? id : null;
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = parseImportantInfoInput(body);
  if (!parsed.valid) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const id = await getRecordId(context);
    if (!id) {
      return NextResponse.json({ error: "Invalid information ID." }, { status: 400 });
    }

    const { data, error } = await getSupabase()
      .from("important_info")
      .update({
        title: parsed.input.title,
        category: parsed.input.category,
        details: parsed.input.details,
        important_date: parsed.input.importantDate,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select(infoColumns)
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      return NextResponse.json(
        { error: "That information could not be found." },
        { status: 404 },
      );
    }
    return NextResponse.json({ record: data });
  } catch (error) {
    console.error("Could not update important information:", error);
    return NextResponse.json(
      { error: "Couldn't update this information." },
      { status: 503 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  try {
    const id = await getRecordId(context);
    if (!id) {
      return NextResponse.json({ error: "Invalid information ID." }, { status: 400 });
    }

    const { data, error } = await getSupabase()
      .from("important_info")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      return NextResponse.json(
        { error: "That information could not be found." },
        { status: 404 },
      );
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Could not delete important information:", error);
    return NextResponse.json(
      { error: "Couldn't delete this information." },
      { status: 503 },
    );
  }
}
