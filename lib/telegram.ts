import { randomBytes } from "node:crypto";

export function createTelegramConnectionToken() {
  return randomBytes(24).toString("hex");
}

export function getTelegramBotToken() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) {
    throw new Error("TELEGRAM_BOT_TOKEN is not configured.");
  }
  return token;
}

export async function callTelegramApi(
  method:
    | "sendMessage"
    | "setWebhook"
    | "deleteWebhook"
    | "answerCallbackQuery"
    | "editMessageText",
  body: Record<string, unknown>,
) {
  const token = getTelegramBotToken();
  const response = await fetch(
    `https://api.telegram.org/bot${token}/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
  const result = (await response.json()) as {
    ok: boolean;
    description?: string;
    result?: unknown;
  };

  if (!response.ok || !result.ok) {
    throw new Error(result.description || `Telegram ${method} failed.`);
  }

  return result;
}
