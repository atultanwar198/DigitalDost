import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAuthenticated())) {
    return NextResponse.json(
      { error: "Sign in to continue." },
      { status: 401 },
    );
  }

  let body: { isDone?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }
  if (typeof body.isDone !== "boolean") {
    return NextResponse.json(
      { error: "Choose a valid reminder status." },
      { status: 400 },
    );
  }

  try {
    const { id } = await context.params;
    const { data, error } = await getSupabase()
      .from("reminders")
      .update({ is_done: body.isDone })
      .eq("id", id)
      .select("id, title, notes, remind_at, is_done, created_at")
      .single();
    if (error) throw error;
    return NextResponse.json({ reminder: data });
  } catch (error) {
    console.error("Could not update reminder:", error);
    return NextResponse.json(
      { error: "Couldn't update that reminder." },
      { status: 503 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await isAuthenticated())) {
    return NextResponse.json(
      { error: "Sign in to continue." },
      { status: 401 },
    );
  }

  try {
    const { id } = await context.params;
    const { error } = await getSupabase()
      .from("reminders")
      .delete()
      .eq("id", id);
    if (error) throw error;
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Could not delete reminder:", error);
    return NextResponse.json(
      { error: "Couldn't delete that reminder." },
      { status: 503 },
    );
  }
}
