import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST() {
  return NextResponse.json(
    { error: "Inbound Telegram updates are disabled." },
    { status: 410 },
  );
}
