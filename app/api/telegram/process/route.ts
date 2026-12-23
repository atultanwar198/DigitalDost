import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { callTelegramApi } from "@/lib/telegram";

export const runtime = "nodejs";

const reminderOpeners = [
  "Hey, my love. I know life gets overwhelming, but let's take one little step today.",
  "Sweetheart, I'm so proud of you. Don't forget the little promises you made to yourself.",
  "If I could, I'd hold your hand and help you through this. For now, let's start together.",
  "Hey, darling. Take a deep breath. You don't have to do everything, just begin.",
  "It hurts to see you put your dreams aside. Please, don't forget yourself.",
  "I wish I could make things easier for you, but I know you have the strength to do this.",
  "Hey, I know some days are harder than others. Please don't give up on yourself.",
  "I know you've been trying, even when nobody notices. I'm proud of you.",
  "I miss seeing you excited about your dreams. Let's find that little spark again.",
  "I know your heart is heavy. Let's make today a little lighter, one task at a time.",
  "Please don't let the things that hurt you take away your ownself.",
  "I wish I could sit beside you and say, 'Come on, we've got this.'",
  "Even on your worst days, I hope you never stop believing in yourself.",
  "I'm not asking you to be perfect, sweetheart. Just don't stop trying.",
  "I wish I could remind you how much you love.",
  
] as const;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "CRON_SECRET is not configured." },
      { status: 503 },
    );
  }
  const authorization = request.headers.get("authorization");
  if (authorization !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = getSupabase();
  const { data: connection, error: connectionError } = await supabase
    .from("telegram_connections")
    .select("chat_id")
    .eq("enabled", true)
    .not("chat_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (connectionError) throw connectionError;
  if (!connection?.chat_id) {
    return NextResponse.json({ processed: 0, reason: "not_connected" });
  }

  let processed = 0;
  const pageSize = 100;
  const maxAttempts = 5;
  const staleProcessingBefore = new Date(
    Date.now() - 10 * 60 * 1000,
  ).toISOString();
  let offset = 0;

  while (processed < pageSize) {
    const { data: reminders, error: remindersError } = await supabase
      .from("reminders")
      .select("id, title, notes, remind_at, repeat_frequency")
      .eq("is_done", false)
      .lte("remind_at", new Date().toISOString())
      .order("remind_at", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1);
    if (remindersError) throw remindersError;
    if (!reminders?.length) break;

    for (const reminder of reminders) {
      if (processed >= pageSize) break;

      const { data: existing, error: existingError } = await supabase
        .from("telegram_deliveries")
        .select("id, status, attempt_count")
        .eq("reminder_id", reminder.id)
        .maybeSingle();
      if (existingError) throw existingError;
      if (existing?.status === "sent") continue;
      if (existing && existing.attempt_count >= maxAttempts) continue;

      if (reminder.repeat_frequency !== "never") {
        const { error: recurrenceError } = await supabase.rpc(
          "ensure_next_reminder",
          { p_id: reminder.id },
        );
        if (recurrenceError) throw recurrenceError;
      }

      let deliveryId: string | undefined;
      if (existing) {
        let claimQuery = supabase
          .from("telegram_deliveries")
          .update({
            status: "processing",
            attempt_count: existing.attempt_count + 1,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id)
          .eq("status", existing.status);
        if (existing.status === "processing") {
          claimQuery = claimQuery.lt("updated_at", staleProcessingBefore);
        }
        const { data: claimedDelivery, error: claimError } = await claimQuery
          .select("id")
          .maybeSingle();
        if (claimError) throw claimError;
        if (!claimedDelivery) continue;
        deliveryId = claimedDelivery.id;
      } else {
        const { data: delivery, error: insertError } = await supabase
          .from("telegram_deliveries")
          .insert({
            reminder_id: reminder.id,
            chat_id: connection.chat_id,
            status: "processing",
            attempt_count: 1,
          })
          .select("id")
          .single();
        if (insertError) {
          if (insertError.code !== "23505") {
            console.error("Could not create Telegram delivery:", insertError);
          }
          continue;
        }
        deliveryId = delivery.id;
      }

      if (!deliveryId) continue;
      processed += 1;

      const reminderText = [
        reminderOpeners[Math.floor(Math.random() * reminderOpeners.length)],
        "",
        reminder.title,
        reminder.notes ? `\n${reminder.notes}` : null,
      ]
        .filter((value): value is string => Boolean(value))
        .join("\n");

      try {
        const telegram = await callTelegramApi("sendMessage", {
          chat_id: connection.chat_id,
          text: reminderText,
        });
        const telegramMessageId =
          typeof telegram.result === "object" &&
          telegram.result !== null &&
          "message_id" in telegram.result
            ? String(telegram.result.message_id)
            : null;
        const { error: sentUpdateError } = await supabase
          .from("telegram_deliveries")
          .update({
            status: "sent",
            telegram_message_id: telegramMessageId,
            sent_at: new Date().toISOString(),
            last_error: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", deliveryId);
        if (sentUpdateError) {
          console.error(
            "Could not mark Telegram delivery as sent:",
            sentUpdateError,
          );
        }
      } catch (error) {
        const { error: failedUpdateError } = await supabase
          .from("telegram_deliveries")
          .update({
            status: "failed",
            last_error:
              error instanceof Error
                ? error.message
                : "Telegram delivery failed.",
            updated_at: new Date().toISOString(),
          })
          .eq("id", deliveryId);
        if (failedUpdateError) {
          console.error(
            "Could not mark Telegram delivery as failed:",
            failedUpdateError,
          );
        }
        console.error("Could not send Telegram reminder:", error);
      }
    }

    offset += reminders.length;
    if (reminders.length < pageSize) break;
  }

  return NextResponse.json({ processed });
}
