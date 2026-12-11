import { NextResponse } from "next/server";
import {
  clearSession,
  createSession,
  isAuthenticated,
  verifyPassword,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ authenticated: await isAuthenticated() });
}

export async function POST(request: Request) {
  let body: { password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  if (typeof body.password !== "string" || body.password.length === 0) {
    return NextResponse.json(
      { error: "Enter your password." },
      { status: 400 },
    );
  }

  try {
    if (!verifyPassword(body.password)) {
      return NextResponse.json(
        { error: "That password doesn't match." },
        { status: 401 },
      );
    }
    await createSession();
    return NextResponse.json({ authenticated: true });
  } catch (error) {
    console.error("Authentication is not configured:", error);
    return NextResponse.json(
      { error: "The app isn't configured yet." },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  await clearSession();
  return NextResponse.json({ authenticated: false });
}
