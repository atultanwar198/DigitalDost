"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import type { Reminder } from "@/lib/supabase";
import type { CreateReminderInput } from "@/lib/task-types";
import type { DashboardSection } from "@/lib/dashboard-sections";
import Dashboard from "@/components/dashboard/Dashboard";
import LoginScreen from "@/components/login/LoginScreen";
import styles from "../app/page.module.css";

type ViewState = "checking" | "login" | "app";

type DigitalDostAppProps = {
  section: DashboardSection;
};

export default function DigitalDostApp({ section }: DigitalDostAppProps) {
  const [view, setView] = useState<ViewState>("checking");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadReminders = useCallback(async () => {
    const response = await fetch("/api/reminders", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok)
      throw new Error(result.error || "Couldn't load reminders.");
    setReminders(result.reminders);
  }, []);

  useEffect(() => {
    let active = true;
    let refreshInterval: ReturnType<typeof setInterval> | undefined;
    fetch("/api/auth")
      .then((response) => response.json())
      .then(async ({ authenticated }: { authenticated: boolean }) => {
        if (!active) return;
        if (!authenticated) {
          setView("login");
          return;
        }
        setView("app");
        try {
          await loadReminders();
          refreshInterval = setInterval(() => {
            if (document.visibilityState === "visible") {
              void loadReminders().catch((loadError: unknown) => {
                if (active) {
                  setError(
                    loadError instanceof Error
                      ? loadError.message
                      : "Couldn't refresh reminders.",
                  );
                }
              });
            }
          }, 15000);
        } catch (loadError) {
          if (active)
            setError(
              loadError instanceof Error
                ? loadError.message
                : "Couldn't load reminders.",
            );
        }
      })
      .catch(() => {
        if (active) {
          setView("login");
          setLoginError("Couldn't connect. Please refresh and try again.");
        }
      });
    return () => {
      active = false;
      if (refreshInterval) clearInterval(refreshInterval);
    };
  }, [loadReminders]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Couldn't sign in.");
      setView("app");
      setPassword("");
      await loadReminders();
    } catch (loginIssue) {
      setLoginError(
        loginIssue instanceof Error ? loginIssue.message : "Couldn't sign in.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateReminder(input: CreateReminderInput) {
    setLoading(true);
    try {
      const response = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Couldn't save reminder.");
      setReminders((current) =>
        [...current, result.reminder].sort((a, b) =>
          a.remind_at.localeCompare(b.remind_at),
        ),
      );
      return null;
    } catch (createIssue) {
      return createIssue instanceof Error
        ? createIssue.message
        : "Couldn't save reminder.";
    } finally {
      setLoading(false);
    }
  }

  async function updateReminder(reminder: Reminder, isDone: boolean) {
    setError("");
    try {
      const response = await fetch(`/api/reminders/${reminder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDone }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Couldn't update reminder.");
      setReminders((current) => {
        if (result.deleted) {
          return current.filter((item) => item.id !== reminder.id);
        }

        const updated = current.map((item) =>
          item.id === reminder.id
            ? {
                ...result.reminder,
                telegram_delivery: item.telegram_delivery,
              }
            : item,
        );
        if (
          result.nextReminder &&
          !updated.some((item) => item.id === result.nextReminder.id)
        ) {
          updated.push(result.nextReminder);
        }
        return updated.sort(
          (a, b) =>
            Number(a.is_done) - Number(b.is_done) ||
            a.remind_at.localeCompare(b.remind_at),
        );
      });
    } catch (updateIssue) {
      setError(
        updateIssue instanceof Error
          ? updateIssue.message
          : "Couldn't update reminder.",
      );
    }
  }

  async function deleteReminder(reminder: Reminder) {
    setError("");
    try {
      const response = await fetch(`/api/reminders/${reminder.id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Couldn't delete reminder.");
      setReminders((current) =>
        current.filter((item) => item.id !== reminder.id),
      );
    } catch (deleteIssue) {
      setError(
        deleteIssue instanceof Error
          ? deleteIssue.message
          : "Couldn't delete reminder.",
      );
    }
  }

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    setReminders([]);
    setView("login");
  }

  if (view === "checking") {
    return (
      <main className={styles.loading}>
        <span className={styles.loadingMark} aria-hidden="true">
          D
        </span>
        Getting your day ready…
      </main>
    );
  }

  if (view === "login") {
    return (
      <LoginScreen
        error={loginError}
        loading={loading}
        onChangePassword={setPassword}
        onSubmit={handleLogin}
        password={password}
      />
    );
  }

  return (
    <Dashboard
      error={error}
      key={section}
      section={section}
      isCreating={loading}
      onCreateReminder={handleCreateReminder}
      onDeleteReminder={deleteReminder}
      onDismissError={() => setError("")}
      onSignOut={handleLogout}
      onToggleReminder={updateReminder}
      reminders={reminders}
    />
  );
}
