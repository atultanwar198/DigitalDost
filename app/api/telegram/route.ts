import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";
import { callTelegramApi } from "@/lib/telegram";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  const { data, error } = await getSupabase()
    .from("telegram_connections")
    .select("chat_id, chat_type, telegram_username, enabled, connected_at")
    .order("enabled", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) {
    console.error("Could not load Telegram connection:", error);
    return NextResponse.json(
      { error: "Couldn't load Telegram settings." },
      { status: 503 },
    );
  }

  return NextResponse.json({
    configured: Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim()),
    botUsername:
      process.env.TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, "") ?? null,
    connection: data,
  });
}

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  let body: { chatId?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const chatId = typeof body.chatId === "string" ? body.chatId.trim() : "";
  if (!/^-?\d+$/.test(chatId)) {
    return NextResponse.json(
      { error: "Enter a valid numeric Telegram chat ID." },
      { status: 400 },
    );
  }

  try {
    await callTelegramApi("deleteWebhook", { drop_pending_updates: true });
    await callTelegramApi("sendMessage", {
      chat_id: chatId,
      text: "DigitalDost is connected. Reminders will be sent here.",
    });
    const supabase = getSupabase();

    const { data: existing, error: existingError } = await supabase
      .from("telegram_connections")
      .select("id")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (existingError) throw existingError;

    const { error: clearError } = await supabase
      .from("telegram_connections")
      .update({
        chat_id: null,
        chat_type: null,
        telegram_username: null,
        enabled: false,
        connection_token: null,
        connection_expires_at: null,
        updated_at: new Date().toISOString(),
      })
      .not("id", "is", null);
    if (clearError) throw clearError;

    const connectionValues = {
      chat_id: chatId,
      chat_type: "private",
      telegram_username: null,
      enabled: true,
      connection_token: null,
      connection_expires_at: null,
      connected_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = existing
      ? await supabase
          .from("telegram_connections")
          .update(connectionValues)
          .eq("id", existing.id)
          .select("chat_id, chat_type, telegram_username, enabled, connected_at")
          .single()
      : await supabase
          .from("telegram_connections")
          .insert(connectionValues)
          .select("chat_id, chat_type, telegram_username, enabled, connected_at")
          .single();
    if (error) throw error;

    return NextResponse.json({ connection: data });
  } catch (error) {
    console.error("Could not connect Telegram:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Couldn't prepare Telegram connection.",
      },
      { status: 503 },
    );
  }
}
