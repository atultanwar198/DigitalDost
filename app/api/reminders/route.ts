import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";
import {
  isReminderCategory,
  isReminderPriority,
  isReminderRepeat,
  parseCategoryDetails,
} from "@/lib/task-options";

export const runtime = "nodejs";

const reminderColumns =
  "id, title, notes, remind_at, is_done, created_at, category, category_details, priority, repeat_frequency";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json(
      { error: "Sign in to continue." },
      { status: 401 },
    );
  }

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("reminders")
      .select(reminderColumns)
      .order("is_done", { ascending: true })
      .order("remind_at", { ascending: true });
    if (error) throw error;

    const reminderIds = (data ?? []).map((reminder) => reminder.id);
    const { data: deliveries, error: deliveriesError } = reminderIds.length
      ? await supabase
          .from("telegram_deliveries")
          .select("reminder_id, status, sent_at, response, responded_at")
          .in("reminder_id", reminderIds)
      : { data: [], error: null };
    if (deliveriesError) throw deliveriesError;

    const deliveryByReminder = new Map(
      (deliveries ?? []).map((delivery) => [delivery.reminder_id, delivery]),
    );
    const reminders = (data ?? []).map((reminder) => ({
      ...reminder,
      telegram_delivery: deliveryByReminder.get(reminder.id) ?? null,
    }));
    return NextResponse.json({ reminders });
  } catch (error) {
    console.error("Could not load reminders:", error);
    return NextResponse.json(
      { error: "Couldn't load reminders. Check your Supabase setup." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json(
      { error: "Sign in to continue." },
      { status: 401 },
    );
  }

  let body: {
    title?: unknown;
    notes?: unknown;
    remindAt?: unknown;
    category?: unknown;
    categoryDetails?: unknown;
    priority?: unknown;
    repeatFrequency?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  const remindAt =
    typeof body.remindAt === "string" ? new Date(body.remindAt) : null;
  const category = isReminderCategory(body.category) ? body.category : null;
  const categoryDetails = category
    ? parseCategoryDetails(category, body.categoryDetails)
    : null;

  if (!title || title.length > 120) {
    return NextResponse.json(
      { error: "Add a title (up to 120 characters)." },
      { status: 400 },
    );
  }
  if (notes.length > 1000) {
    return NextResponse.json(
      { error: "Notes must be 1,000 characters or fewer." },
      { status: 400 },
    );
  }
  if (!remindAt || Number.isNaN(remindAt.getTime())) {
    return NextResponse.json(
      { error: "Choose a valid date and time." },
      { status: 400 },
    );
  }
  if (!category || !categoryDetails) {
    return NextResponse.json(
      { error: "Choose a valid category and category details." },
      { status: 400 },
    );
  }
  if (!isReminderPriority(body.priority)) {
    return NextResponse.json(
      { error: "Choose a valid priority." },
      { status: 400 },
    );
  }
  if (!isReminderRepeat(body.repeatFrequency)) {
    return NextResponse.json(
      { error: "Choose a valid repeat schedule." },
      { status: 400 },
    );
  }

  try {
    const { data, error } = await getSupabase()
      .from("reminders")
      .insert({
        title,
        notes: notes || null,
        remind_at: remindAt.toISOString(),
        category,
        category_details: categoryDetails,
        priority: body.priority,
        repeat_frequency: body.repeatFrequency,
      })
      .select(reminderColumns)
      .single();
    if (error) throw error;
    return NextResponse.json(
      { reminder: { ...data, telegram_delivery: null } },
      { status: 201 },
    );
  } catch (error) {
    console.error("Could not create reminder:", error);
    return NextResponse.json(
      { error: "Couldn't save the reminder. Check your Supabase setup." },
      { status: 503 },
    );
  }
}
