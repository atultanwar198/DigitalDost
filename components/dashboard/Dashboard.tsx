"use client";

import { useMemo, useState } from "react";
import type { Reminder } from "@/lib/supabase";
import type { CreateReminderInput } from "@/lib/task-types";
import type { DashboardSection } from "@/lib/dashboard-sections";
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
  section: DashboardSection;
  reminders: Reminder[];
  error: string;
  isCreating: boolean;
  onCreateReminder: (input: CreateReminderInput) => Promise<string | null>;
  onDeleteReminder: (reminder: Reminder) => void;
  onDismissError: () => void;
  onSignOut: () => void;
  onToggleReminder: (reminder: Reminder, isDone: boolean) => void;
};

const sectionCopy: Record<
  DashboardSection,
  { eyebrow: string; title: string; description: string }
> = {
  dashboard: {
    eyebrow: "",
    title: "",
    description: "",
  },
  tasks: {
    eyebrow: "YOUR WORKSPACE / TASKS",
    title: "My tasks",
    description: "Keep everything you need to do in one clear place.",
  },
  "up-next": {
    eyebrow: "YOUR WORKSPACE / UP NEXT",
    title: "Coming up",
    description: "See what is scheduled next and prepare at your pace.",
  },
  insights: {
    eyebrow: "YOUR WORKSPACE / INSIGHTS",
    title: "Your progress",
    description: "A quick view of your tasks, overdue items, and responses.",
  },
  telegram: {
    eyebrow: "YOUR WORKSPACE / INTEGRATIONS",
    title: "Telegram reminders",
    description: "Connect Telegram to receive reminders and respond from chat.",
  },
};

const defaultFilters: Record<DashboardSection, ReminderFilter> = {
  dashboard: "today",
  tasks: "all",
  "up-next": "upcoming",
  insights: "today",
  telegram: "today",
};

export default function Dashboard({
  section,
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
  const [filter, setFilter] = useState<ReminderFilter>(defaultFilters[section]);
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
  const completedCount = reminders.filter(
    (reminder) => reminder.is_done,
  ).length;
  const overdueCount = pendingReminders.filter(
    (reminder) => new Date(reminder.remind_at).getTime() < now,
  ).length;
  const nextReminder = pendingReminders[0];
  const reminderList = (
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
  );
  const progressCard = (
    <ProgressCard
      completedCount={completedCount}
      missedCount={missedCount}
      overdueCount={overdueCount}
      remainingCount={pendingReminders.length}
      totalCount={reminders.length}
    />
  );
  const nextCard = <NextReminderCard reminder={nextReminder} />;
  const pageHeader = section !== "dashboard" && (
    <header className={styles.pageHeader}>
      <p>{sectionCopy[section].eyebrow}</p>
      <h1>{sectionCopy[section].title}</h1>
      <span>{sectionCopy[section].description}</span>
    </header>
  );
  const errorMessage = error && (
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
  );

  return (
    <div className={styles.dashboard} id="dashboard">
      <DashboardSidebar
        missedCount={missedCount}
        onSignOut={onSignOut}
        onAddTask={() => setDialogOpen(true)}
        pendingCount={pendingReminders.length}
        section={section}
      />
      <div className={styles.main}>
        <Topbar
          onAddTask={() => setDialogOpen(true)}
          onSearch={setSearch}
          search={search}
          showSearch={section !== "insights" && section !== "telegram"}
        />
        <main className={styles.content}>
          {section === "dashboard" ? <DashboardIntro /> : pageHeader}
          {errorMessage}
          {section === "dashboard" && (
            <>
              <TelegramSettings />
              <div className={styles.columns}>
                {reminderList}
                <aside className={styles.summary} aria-label="Daily overview">
                  {progressCard}
                  {nextCard}
                </aside>
              </div>
            </>
          )}
          {section === "tasks" && (
            <div className={styles.columns}>
              {reminderList}
              <aside className={styles.summary} aria-label="Task overview">
                {progressCard}
                {nextCard}
              </aside>
            </div>
          )}
          {section === "up-next" && (
            <div className={styles.columns}>
              {reminderList}
              <aside
                className={styles.summary}
                aria-label="Upcoming task overview"
              >
                {nextCard}
                {progressCard}
              </aside>
            </div>
          )}
          {section === "insights" && (
            <div className={styles.insights}>
              {progressCard}
              <section
                aria-labelledby="insights-snapshot-heading"
                className={styles.snapshot}
              >
                <p className={styles.snapshotEyebrow}>LIVE SNAPSHOT</p>
                <h2 id="insights-snapshot-heading">Task health</h2>
                <div className={styles.snapshotGrid}>
                  <div>
                    <span>Open tasks</span>
                    <strong>{pendingReminders.length}</strong>
                  </div>
                  <div>
                    <span>Overdue</span>
                    <strong>{overdueCount}</strong>
                  </div>
                  <div>
                    <span>Completed</span>
                    <strong>{completedCount}</strong>
                  </div>
                  <div>
                    <span>Missed</span>
                    <strong>{missedCount}</strong>
                  </div>
                </div>
                <p className={styles.snapshotNote}>
                  Mark reminders from Telegram or your task list to keep these
                  numbers up to date.
                </p>
              </section>
              {nextCard}
            </div>
          )}
          {section === "telegram" && <TelegramSettings />}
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
