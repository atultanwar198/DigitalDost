"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import styles from "./TelegramSettings.module.css";

type TelegramConnection = {
  chat_id: string | null;
  chat_type: string | null;
  telegram_username: string | null;
  enabled: boolean;
  connected_at: string | null;
};

export default function TelegramSettings({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [connection, setConnection] = useState<TelegramConnection | null>(null);
  const [configured, setConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState("");
  const [chatId, setChatId] = useState("");
  const [botUsername, setBotUsername] = useState<string | null>(null);

  useEffect(() => {
    async function loadStatus() {
      try {
        const response = await fetch("/api/telegram");
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        setConfigured(result.configured);
        setConnection(result.connection);
        setChatId(result.connection?.chat_id ?? "");
        setBotUsername(
          typeof result.botUsername === "string" ? result.botUsername : null,
        );
      } catch (error) {
        setLoadError(true);
        setMessage(
          error instanceof Error ? error.message : "Couldn't load Telegram settings.",
        );
      } finally {
        setLoading(false);
      }
    }
    void loadStatus();
  }, []);

  async function connect() {
    setWorking(true);
    setMessage("");
    try {
      const response = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setConnection(result.connection);
      setLoadError(false);
      setMessage("Connected. Reminders will be sent to this chat.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Couldn't connect Telegram.",
      );
    } finally {
      setWorking(false);
    }
  }

  async function disconnect() {
    setWorking(true);
    setMessage("");
    try {
      const response = await fetch("/api/telegram/disconnect", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setConnection((current) =>
        current ? { ...current, enabled: false } : current,
      );
      setLoadError(false);
      setMessage("Telegram reminders are disabled.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Couldn't disconnect Telegram.",
      );
    } finally {
      setWorking(false);
    }
  }

  async function sendTest() {
    setWorking(true);
    setMessage("");
    try {
      const response = await fetch("/api/telegram/test", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setMessage("Test reminder sent to Telegram.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Couldn't send the test.",
      );
    } finally {
      setWorking(false);
    }
  }

  if (compact) {
    const status = loading
      ? "checking"
      : loadError || !configured
        ? "error"
        : connection?.enabled
          ? "connected"
          : "disconnected";
    const statusLabel =
      status === "connected"
        ? "connected"
        : status === "disconnected"
          ? "not connected"
          : status === "error"
            ? "not configured"
            : "checking status";
    const statusClass =
      status === "connected"
        ? styles.compactConnected
        : status === "disconnected"
            ? styles.compactDisconnected
            : status === "error"
              ? styles.compactError
              : styles.compactChecking;

    return (
      <div className={styles.compactWrap}>
        <Link
          aria-label={`Telegram reminders ${statusLabel}. Open settings.`}
            className={`${styles.compactLink} ${statusClass}`}
          href="/telegram"
          title={`Telegram reminders: ${statusLabel}`}
        >
          <Send aria-hidden="true" size={20} />
        </Link>
      </div>
    );
  }

  return (
    <section
      aria-labelledby="telegram-heading"
      className={styles.card}
      id="settings"
    >
      <header className={styles.header}>
        <span aria-hidden="true" className={styles.icon}>
          <Send size={21} />
        </span>
        <div className={styles.title}>
          <h2 id="telegram-heading">Telegram</h2>
          <p>One-way reminders to your chat.</p>
        </div>
        <span
          className={`${styles.badge} ${
            connection?.enabled ? styles.connected : ""
          }`}
        >
          <span className={styles.dot} />
          {loading
            ? "Checking"
            : connection?.enabled
              ? "Connected"
              : "Not connected"}
        </span>
      </header>

      {loading ? (
        <p className={styles.note}>Checking your connection…</p>
      ) : !configured ? (
        <p className={styles.notice} role="alert">
          Telegram bot is not configured. Add TELEGRAM_BOT_TOKEN on the server.
        </p>
      ) : connection?.enabled ? (
        <div className={styles.content}>
          <p className={styles.note}>
            Reminders send automatically. Telegram messages are not read.
          </p>
          <div className={styles.actions}>
            <button disabled={working} onClick={sendTest} type="button">
              {working ? "Working…" : "Send test"}
            </button>
            <button
              className={styles.disconnect}
              disabled={working}
              onClick={disconnect}
              type="button"
            >
              Disconnect
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.content}>
          <p className={styles.note}>
            Open the bot and press Start. Find your chat ID with{" "}
            <a href="https://t.me/userinfobot" rel="noreferrer" target="_blank">
              @userinfobot
            </a>
            .
          </p>
          {botUsername && (
            <a
              className={styles.link}
              href={`https://t.me/${botUsername}`}
              rel="noreferrer"
              target="_blank"
            >
              Open @{botUsername}
            </a>
          )}
          <div className={styles.chatIdField}>
            <label htmlFor="telegram-chat-id">Telegram chat ID</label>
            <input
              id="telegram-chat-id"
              disabled={working}
              inputMode="numeric"
              onChange={(event) => setChatId(event.target.value)}
              placeholder="123456789"
              value={chatId}
            />
            <button
              disabled={working || !chatId.trim()}
              onClick={connect}
              type="button"
            >
              {working ? "Connecting…" : "Connect"}
            </button>
          </div>
        </div>
      )}

      {message && (
        <p className={styles.feedback} role="status">
          {message}
        </p>
      )}
    </section>
  );
}
