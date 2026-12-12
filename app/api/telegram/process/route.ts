import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { callTelegramApi } from "@/lib/telegram";

export const runtime = "nodejs";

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
      .select("id, title, notes, remind_at")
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
        "DigitalDost reminder",
        "",
        reminder.title,
        reminder.notes ? `\n${reminder.notes}` : null,
        "\nDid you complete this task?",
      ]
        .filter((value): value is string => Boolean(value))
        .join("\n");

      try {
        const telegram = await callTelegramApi("sendMessage", {
          chat_id: connection.chat_id,
          text: reminderText,
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "Completed",
                  callback_data: `digitaldost:completed:${deliveryId}`,
                },
                {
                  text: "Missed",
                  callback_data: `digitaldost:missed:${deliveryId}`,
                },
              ],
            ],
          },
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
          console.error("Could not mark Telegram delivery as sent:", sentUpdateError);
        }
      } catch (error) {
        const { error: failedUpdateError } = await supabase
          .from("telegram_deliveries")
          .update({
            status: "failed",
            last_error:
              error instanceof Error ? error.message : "Telegram delivery failed.",
            updated_at: new Date().toISOString(),
          })
          .eq("id", deliveryId);
        if (failedUpdateError) {
          console.error("Could not mark Telegram delivery as failed:", failedUpdateError);
        }
        console.error("Could not send Telegram reminder:", error);
      }
    }

    offset += reminders.length;
    if (reminders.length < pageSize) break;
  }

  return NextResponse.json({ processed });
}
