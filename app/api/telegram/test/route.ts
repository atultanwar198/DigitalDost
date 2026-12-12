import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";
import { callTelegramApi } from "@/lib/telegram";

export const runtime = "nodejs";

export async function POST() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  const { data: connection, error } = await getSupabase()
    .from("telegram_connections")
    .select("chat_id, enabled")
    .eq("enabled", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!connection?.chat_id) {
    return NextResponse.json(
      { error: "Connect Telegram before sending a test." },
      { status: 400 },
    );
  }

  try {
    await callTelegramApi("sendMessage", {
      chat_id: connection.chat_id,
      text: "DigitalDost Telegram test: reminders are connected successfully.",
    });
    return NextResponse.json({ sent: true });
  } catch (error) {
    console.error("Could not send Telegram test:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Couldn't send the Telegram test.",
      },
      { status: 502 },
    );
  }
}
