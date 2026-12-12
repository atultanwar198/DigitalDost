import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";
import { callTelegramApi, createTelegramConnectionToken } from "@/lib/telegram";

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
    configured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
    connection: data,
  });
}

export async function POST() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  try {
    const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      throw new Error("TELEGRAM_WEBHOOK_SECRET is not configured.");
    }
    const botUsername = process.env.TELEGRAM_BOT_USERNAME?.replace(/^@/, "");
    if (!botUsername) {
      throw new Error("TELEGRAM_BOT_USERNAME is not configured.");
    }
    const webhookUrl = process.env.TELEGRAM_WEBHOOK_URL?.trim();
    if (!webhookUrl) {
      throw new Error("TELEGRAM_WEBHOOK_URL is not configured.");
    }

    await callTelegramApi("setWebhook", {
      url: webhookUrl,
      secret_token: webhookSecret,
      allowed_updates: ["message", "callback_query"],
    });

    const token = createTelegramConnectionToken();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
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
      enabled: false,
      connection_token: token,
      connection_expires_at: expiresAt,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = existing
      ? await supabase
          .from("telegram_connections")
          .update(connectionValues)
          .eq("id", existing.id)
          .select("id")
          .single()
      : await supabase
          .from("telegram_connections")
          .insert(connectionValues)
          .select("id")
          .single();
    if (error) throw error;

    return NextResponse.json({
      connectionUrl: `https://t.me/${botUsername}?start=${token}`,
      expiresAt,
      connectionId: data.id,
    });
  } catch (error) {
    console.error("Could not start Telegram connection:", error);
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
