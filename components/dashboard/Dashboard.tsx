"use client";

import { useMemo, useState } from "react";
import type { Reminder } from "@/lib/supabase";
import type { CreateReminderInput } from "@/lib/task-types";
import DashboardIntro from "./DashboardIntro";
import DashboardSidebar from "./DashboardSidebar";
import NextReminderCard from "./NextReminderCard";
import ProgressCard from "./ProgressCard";
import ReminderDialog from "./ReminderDialog";
import ReminderList, { type ReminderFilter } from "./ReminderList";
import Topbar from "./Topbar";
import TelegramSettings from "./TelegramSettings";
import styles from "./Dashboard.module.css";

type DashboardProps = {
  reminders: Reminder[];
  error: string;
  isCreating: boolean;
  onCreateReminder: (input: CreateReminderInput) => Promise<string | null>;
  onDeleteReminder: (reminder: Reminder) => void;
  onDismissError: () => void;
  onSignOut: () => void;
  onToggleReminder: (reminder: Reminder, isDone: boolean) => void;
};

export default function Dashboard({
  reminders,
  error,
  isCreating,
  onCreateReminder,
  onDeleteReminder,
  onDismissError,
  onSignOut,
  onToggleReminder,
}: DashboardProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ReminderFilter>("today");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [now] = useState(() => Date.now());

  const sortedReminders = useMemo(
    () => [...reminders].sort((a, b) => a.remind_at.localeCompare(b.remind_at)),
    [reminders],
  );
  const missedCount = sortedReminders.filter(
    (reminder) => reminder.telegram_delivery?.response === "missed",
  ).length;
  const pendingReminders = sortedReminders.filter(
    (reminder) =>
      !reminder.is_done && reminder.telegram_delivery?.response !== "missed",
  );
  const completedCount = reminders.filter((reminder) => reminder.is_done).length;
  const overdueCount = pendingReminders.filter(
    (reminder) => new Date(reminder.remind_at).getTime() < now,
  ).length;
  const nextReminder = pendingReminders[0];

  return (
    <div className={styles.dashboard} id="dashboard">
      <DashboardSidebar
        onSignOut={onSignOut}
        pendingCount={pendingReminders.length}
      />
      <div className={styles.main}>
        <Topbar
          onAddTask={() => setDialogOpen(true)}
          onSearch={setSearch}
          search={search}
        />
        <main className={styles.content}>
          <DashboardIntro />
          {error && (
            <div className={styles.error} role="alert">
              <span>{error}</span>
              <button
                aria-label="Dismiss error"
                className={styles.dismissError}
                onClick={onDismissError}
                type="button"
              >
                ×
              </button>
            </div>
          )}
          <TelegramSettings />
          <div className={styles.columns}>
            <ReminderList
              filter={filter}
              onDelete={onDeleteReminder}
              onFilterChange={setFilter}
              onAddTask={() => setDialogOpen(true)}
              onViewAll={() => {
                setSearch("");
                setFilter("all");
              }}
              onToggle={onToggleReminder}
              reminders={sortedReminders}
              now={now}
              search={search}
            />
            <aside className={styles.summary} aria-label="Daily overview">
              <ProgressCard
                completedCount={completedCount}
                missedCount={missedCount}
                overdueCount={overdueCount}
                remainingCount={pendingReminders.length}
                totalCount={reminders.length}
              />
              <NextReminderCard reminder={nextReminder} />
            </aside>
          </div>
        </main>
      </div>
      {dialogOpen && (
        <ReminderDialog
          isSaving={isCreating}
          onClose={() => setDialogOpen(false)}
          onCreate={onCreateReminder}
        />
      )}
    </div>
  );
}
