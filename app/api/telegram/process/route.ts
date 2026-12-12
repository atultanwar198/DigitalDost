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

  const { data: reminders, error: remindersError } = await supabase
    .from("reminders")
    .select("id, title, notes, remind_at")
    .eq("is_done", false)
    .lte("remind_at", new Date().toISOString())
    .order("remind_at", { ascending: true })
    .limit(100);
  if (remindersError) throw remindersError;

  let processed = 0;
  for (const reminder of reminders ?? []) {
    const { data: existing } = await supabase
      .from("telegram_deliveries")
      .select("id, status, attempt_count")
      .eq("reminder_id", reminder.id)
      .maybeSingle();
    if (existing?.status === "sent") continue;

    let deliveryId = existing?.id as string | undefined;
    if (existing) {
      if (existing.status === "processing") {
        const { data: staleDelivery } = await supabase
          .from("telegram_deliveries")
          .select("id")
          .eq("id", existing.id)
          .eq("status", "processing")
          .lt("updated_at", new Date(Date.now() - 10 * 60 * 1000).toISOString())
          .maybeSingle();
        if (!staleDelivery) continue;
      }
      const { error: retryError } = await supabase
        .from("telegram_deliveries")
        .update({
          status: "processing",
          attempt_count: (existing.attempt_count ?? 0) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id);
      if (retryError) {
        console.error("Could not retry Telegram delivery:", retryError);
        continue;
      }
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

    const reminderText = [
      "DigitalDost reminder",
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
      await supabase
        .from("telegram_deliveries")
        .update({
          status: "sent",
          telegram_message_id: telegramMessageId,
          sent_at: new Date().toISOString(),
          last_error: null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", deliveryId);
    } catch (error) {
      await supabase
        .from("telegram_deliveries")
        .update({
          status: "failed",
          last_error:
            error instanceof Error ? error.message : "Telegram delivery failed.",
          updated_at: new Date().toISOString(),
        })
        .eq("id", deliveryId);
    }
    processed += 1;
  }

  return NextResponse.json({ processed });
}
