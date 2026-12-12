import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";
import type { Reminder } from "@/lib/supabase";
import {
  isReminderCategory,
  isReminderPriority,
  isReminderRepeat,
  parseCategoryDetails,
} from "@/lib/task-options";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

type CompletionResult = {
  reminder: Reminder;
  nextReminder: Reminder | null;
  deleted: boolean;
};

function isCompletionResult(value: unknown): value is CompletionResult {
  if (typeof value !== "object" || value === null) return false;
  const result = value as Record<string, unknown>;
  if (
    typeof result.reminder !== "object" ||
    result.reminder === null ||
    typeof result.deleted !== "boolean" ||
    (result.nextReminder !== null &&
      (typeof result.nextReminder !== "object" ||
        result.nextReminder === null))
  ) {
    return false;
  }

  const isReminder = (reminderValue: unknown): reminderValue is Reminder => {
    if (typeof reminderValue !== "object" || reminderValue === null) {
      return false;
    }
    const reminder = reminderValue as Record<string, unknown>;
    return (
      typeof reminder.id === "string" &&
      typeof reminder.title === "string" &&
      (typeof reminder.notes === "string" || reminder.notes === null) &&
      typeof reminder.remind_at === "string" &&
      typeof reminder.is_done === "boolean" &&
      typeof reminder.created_at === "string" &&
      isReminderCategory(reminder.category) &&
      parseCategoryDetails(reminder.category, reminder.category_details) !==
        null &&
      isReminderPriority(reminder.priority) &&
      isReminderRepeat(reminder.repeat_frequency)
    );
  };

  return (
    isReminder(result.reminder) &&
    (result.nextReminder === null || isReminder(result.nextReminder))
  );
}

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
    const { data, error } = await getSupabase().rpc("complete_reminder", {
      p_id: id,
      p_is_done: body.isDone,
    });
    if (error) throw error;
    if (data === null) {
      return NextResponse.json(
        { error: "That task could not be found." },
        { status: 404 },
      );
    }
    if (!isCompletionResult(data)) {
      throw new Error("The completion function returned an invalid response.");
    }
    return NextResponse.json(data);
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
