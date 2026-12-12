import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";
import { callTelegramApi } from "@/lib/telegram";

export const runtime = "nodejs";

export async function POST() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  const supabase = getSupabase();
  const { error } = await supabase
    .from("telegram_connections")
    .update({
      enabled: false,
      connection_token: null,
      connection_expires_at: null,
    })
    .not("id", "is", null);
  if (error) {
    console.error("Could not disconnect Telegram:", error);
    return NextResponse.json(
      { error: "Couldn't disconnect Telegram." },
      { status: 503 },
    );
  }

  return NextResponse.json({ disconnected: true });
}
