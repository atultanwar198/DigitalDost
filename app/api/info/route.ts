import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";
import { parseImportantInfoInput } from "@/lib/important-info";

export const runtime = "nodejs";

const infoColumns =
  "id, title, category, details, important_date, created_at, updated_at";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  try {
    const { data, error } = await getSupabase()
      .from("important_info")
      .select(infoColumns)
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ records: data });
  } catch (error) {
    console.error("Could not load important information:", error);
    return NextResponse.json(
      { error: "Couldn't load your saved information." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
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
    const { data, error } = await getSupabase()
      .from("important_info")
      .insert({
        title: parsed.input.title,
        category: parsed.input.category,
        details: parsed.input.details,
        important_date: parsed.input.importantDate,
      })
      .select(infoColumns)
      .single();
    if (error) throw error;
    return NextResponse.json({ record: data }, { status: 201 });
  } catch (error) {
    console.error("Could not save important information:", error);
    return NextResponse.json(
      { error: "Couldn't save this information." },
      { status: 503 },
    );
  }
}
