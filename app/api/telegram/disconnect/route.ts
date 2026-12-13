import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";
import { callTelegramApi } from "@/lib/telegram";

export const runtime = "nodejs";

export async function POST() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  try {
    await callTelegramApi("deleteWebhook", { drop_pending_updates: true });
    const { error } = await getSupabase()
      .from("telegram_connections")
      .update({
        enabled: false,
        connection_token: null,
        connection_expires_at: null,
      })
      .not("id", "is", null);
    if (error) throw error;
    return NextResponse.json({ disconnected: true });
  } catch (error) {
    console.error("Could not disconnect Telegram:", error);
    return NextResponse.json(
      { error: "Couldn't disconnect Telegram." },
      { status: 503 },
    );
  }
}
