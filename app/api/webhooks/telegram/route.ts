import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { callTelegramApi } from "@/lib/telegram";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const configuredSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (!configuredSecret) {
    return NextResponse.json(
      { error: "Telegram webhook secret is not configured." },
      { status: 503 },
    );
  }

  if (
    request.headers.get("x-telegram-bot-api-secret-token") !== configuredSecret
  ) {
    return NextResponse.json(
      { error: "Invalid webhook secret." },
      { status: 401 },
    );
  }

  let update: {
    message?: {
      text?: unknown;
      chat?: { id?: unknown; type?: unknown };
      from?: { username?: unknown };
    };
    callback_query?: {
      id?: unknown;
      data?: unknown;
      message?: {
        message_id?: unknown;
        chat?: { id?: unknown };
        text?: unknown;
      };
    };
  };
  try {
    update = await request.json();
  } catch {
    return NextResponse.json({ ok: true });
  }

  const callback = update.callback_query;
  if (callback) {
    const callbackId = typeof callback.id === "string" ? callback.id : null;
    const callbackData =
      typeof callback.data === "string" ? callback.data : "";
    const chatId =
      typeof callback.message?.chat?.id === "number" ||
      typeof callback.message?.chat?.id === "string"
        ? String(callback.message.chat.id)
        : null;
    const action = callbackData.match(
      /^digitaldost:(completed|missed):([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i,
    );

    if (callbackId) {
      if (!chatId || !action) {
        await callTelegramApi("answerCallbackQuery", {
          callback_query_id: callbackId,
          text: "This reminder action is invalid.",
          show_alert: true,
        });
        return NextResponse.json({ ok: true });
      }

      const supabase = getSupabase();
      const { data: response, error: responseError } = await supabase.rpc(
        "respond_to_telegram_reminder",
        {
          p_delivery_id: action[2],
          p_chat_id: chatId,
          p_response: action[1],
        },
      );
      if (responseError) {
        console.error("Could not save Telegram reminder response:", responseError);
        throw responseError;
      }

      if (!response) {
        await callTelegramApi("answerCallbackQuery", {
          callback_query_id: callbackId,
          text: "This reminder is no longer available.",
          show_alert: true,
        });
        return NextResponse.json({ ok: true });
      }

      const alreadyResponded = response !== action[1];
      await callTelegramApi("answerCallbackQuery", {
        callback_query_id: callbackId,
        text: alreadyResponded
          ? `This task was already marked ${response}.`
          : `Task marked ${response}.`,
      });

      const messageId = callback.message?.message_id;
      if (
        (typeof messageId === "number" || typeof messageId === "string") &&
        chatId
      ) {
        const messageText =
          typeof callback.message?.text === "string"
            ? callback.message.text.replace(
                /\n\nStatus: (?:completed|missed)\.$/i,
                "",
              )
            : "DigitalDost reminder";
        await callTelegramApi("editMessageText", {
          chat_id: chatId,
          message_id: messageId,
          text: `${messageText}\n\nStatus: ${response}.`,
          reply_markup: { inline_keyboard: [] },
        });
      }
    }

    return NextResponse.json({ ok: true });
  }

  const message = update.message;
  const chatId =
    typeof message?.chat?.id === "number" ||
    typeof message?.chat?.id === "string"
      ? String(message.chat.id)
      : null;
  const chatType =
    typeof message?.chat?.type === "string" ? message.chat.type : null;
  const username =
    typeof message?.from?.username === "string" ? message.from.username : null;
  const text = typeof message?.text === "string" ? message.text.trim() : "";

  if (!chatId || !text) {
    return NextResponse.json({ ok: true });
  }

  const supabase = getSupabase();

  if (text.startsWith("/start")) {
    const token = text.split(/\s+/)[1];
    if (!token) {
      await callTelegramApi("sendMessage", {
        chat_id: chatId,
        text: "Open DigitalDost and select Connect Telegram to get your private connection link.",
      });
      return NextResponse.json({ ok: true });
    }

    const now = new Date();
    const { data: claimed, error: claimError } = await supabase
      .from("telegram_connections")
      .update({
        chat_id: chatId,
        chat_type: chatType,
        telegram_username: username,
        enabled: true,
        connection_token: null,
        connection_expires_at: null,
        connected_at: now.toISOString(),
        last_message_at: now.toISOString(),
      })
      .eq("connection_token", token)
      .gt("connection_expires_at", now.toISOString())
      .select("id")
      .maybeSingle();
    if (claimError) {
      console.error("Could not claim Telegram connection:", claimError);
      return NextResponse.json({ ok: true });
    }

    if (!claimed) {
      await callTelegramApi("sendMessage", {
        chat_id: chatId,
        text: "This connection link is invalid or has expired. Create a new link in DigitalDost.",
      });
      return NextResponse.json({ ok: true });
    }

    await callTelegramApi("sendMessage", {
      chat_id: chatId,
      text: "DigitalDost Telegram reminders are connected. Use /stop to disable reminders.",
    });
  }

  if (text === "/stop") {
    await supabase
      .from("telegram_connections")
      .update({
        enabled: false,
        connection_token: null,
        connection_expires_at: null,
        last_message_at: new Date().toISOString(),
      })
      .eq("chat_id", chatId);
    await callTelegramApi("sendMessage", {
      chat_id: chatId,
      text: "Telegram reminders have been disabled. Use DigitalDost to connect again.",
    });
  }

  if (text === "/status") {
    const { data: connection } = await supabase
      .from("telegram_connections")
      .select("enabled")
      .eq("chat_id", chatId)
      .maybeSingle();
    await callTelegramApi("sendMessage", {
      chat_id: chatId,
      text: connection?.enabled
        ? "DigitalDost Telegram reminders are enabled."
        : "DigitalDost Telegram reminders are disabled.",
    });
  }

  return NextResponse.json({ ok: true });
}
