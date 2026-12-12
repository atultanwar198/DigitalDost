"use client";

import { useEffect, useState } from "react";
import styles from "./TelegramSettings.module.css";

type TelegramConnection = {
  chat_id: string | null;
  chat_type: string | null;
  telegram_username: string | null;
  enabled: boolean;
  connected_at: string | null;
};

export default function TelegramSettings() {
  const [connection, setConnection] = useState<TelegramConnection | null>(null);
  const [configured, setConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState("");
  const [connectionUrl, setConnectionUrl] = useState("");

  useEffect(() => {
    async function loadStatus() {
      try {
        const response = await fetch("/api/telegram");
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        setConfigured(result.configured);
        setConnection(result.connection);
      } catch (error) {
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
      const response = await fetch("/api/telegram", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setConnectionUrl(result.connectionUrl);
      setMessage("Open Telegram and start the bot within 15 minutes.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Couldn't start Telegram connection.",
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
      setConnection(null);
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

  return (
    <section className={styles.card} id="settings" aria-labelledby="telegram-heading">
      <div>
        <p className={styles.eyebrow}>INTEGRATION // 01</p>
        <h2 id="telegram-heading">TELEGRAM REMINDERS</h2>
      </div>
      {loading ? (
        <p className={styles.status}>Checking connection...</p>
      ) : (
        <>
          <div className={styles.row}>
            <span
              className={`${styles.dot} ${
                connection?.enabled ? styles.online : ""
              }`}
            />
            <div>
              <strong>{connection?.enabled ? "Connected" : "Not connected"}</strong>
              {connection?.telegram_username && (
                <small>@{connection.telegram_username}</small>
              )}
            </div>
          </div>
          {!configured && (
            <p className={styles.notice}>
              Add TELEGRAM_BOT_TOKEN to the server environment first.
            </p>
          )}
          <div className={styles.actions}>
            {connection?.enabled ? (
              <>
                <button disabled={working} onClick={sendTest} type="button">
                  Send test
                </button>
                <button
                  className={styles.disconnect}
                  disabled={working}
                  onClick={disconnect}
                  type="button"
                >
                  Disconnect
                </button>
              </>
            ) : (
              <button disabled={working || !configured} onClick={connect} type="button">
                Connect Telegram
              </button>
            )}
          </div>
        </>
      )}
      {message && <p className={styles.message}>{message}</p>}
      {connectionUrl && (
        <a
          className={styles.link}
          href={connectionUrl}
          rel="noreferrer"
          target="_blank"
        >
          Open Telegram bot
        </a>
      )}
    </section>
  );
}
