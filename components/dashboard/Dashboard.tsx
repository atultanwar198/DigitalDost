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
import ImportantInfo from "./ImportantInfo";
import Sleep from "./Sleep";
import WeatherCard from "@/app/weather/WeatherCard";
import ShelvesPage from "@/app/shelves/Shelves";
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
  shelves: {
    eyebrow: "YOUR COLLECTIONS",
    title: "My shelves",
    description: "Books, anime, movies, and places in one personal collection.",
  },
  sleep: {
    eyebrow: "YOUR WELLBEING / SLEEP",
    title: "Sleep tracker",
    description: "Keep track of your sleep cycle and nightly routine.",
  },
  telegram: {
    eyebrow: "YOUR WORKSPACE / INTEGRATIONS",
    title: "Telegram reminders",
    description: "Connect Telegram to receive reminder messages.",
  },
  info: {
    eyebrow: "YOUR SPACE / REFERENCE",
    title: "Important info",
    description: "Keep non-sensitive notes, dates, and references together.",
  },
};

const defaultFilters: Record<DashboardSection, ReminderFilter> = {
  dashboard: "today",
  tasks: "all",
  shelves: "today",
  sleep: "today",
  telegram: "today",
  info: "all",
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
  const sectionReminders = sortedReminders;
  const pendingReminders = sectionReminders.filter(
    (reminder) => !reminder.is_done,
  );
  const completedCount = sectionReminders.filter(
    (reminder) => reminder.is_done,
  ).length;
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
      reminders={sectionReminders}
      heading="MY TASKS"
      now={now}
      search={search}
      showDate={false}
    />
  );
  const progressCard = (
    <ProgressCard
      completedCount={completedCount}
      remainingCount={pendingReminders.length}
      totalCount={sectionReminders.length}
    />
  );
  const nextCard = <NextReminderCard reminders={sectionReminders} />;
  const pageHeader = section !== "dashboard" &&
    section !== "info" &&
    section !== "sleep" &&
    section !== "shelves" && (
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
        onSignOut={onSignOut}
        onAddTask={() => setDialogOpen(true)}
        pendingCount={reminders.filter((reminder) => !reminder.is_done).length}
        section={section}
      />
      <div className={styles.main}>
        <Topbar
          onAddTask={() => setDialogOpen(true)}
          onSearch={setSearch}
          search={search}
          showSearch={
            section !== "telegram" &&
            section !== "info" &&
            section !== "sleep"
          }
        />
        <main className={styles.content}>
          {section === "dashboard" ? <DashboardIntro /> : pageHeader}
          {errorMessage}
          {section === "dashboard" && (
            <>
              <div className={styles.columns}>
                {reminderList}
                <aside className={styles.summary} aria-label="Daily overview">
                  <div className=" flex gap-3 items-end justify-end px-3 ">
                    <WeatherCard compact />
                    <TelegramSettings compact />
                  </div>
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
          {section === "telegram" && <TelegramSettings />}
          {section === "sleep" && <Sleep />}
          {section === "shelves" && <ShelvesPage />}
          {section === "info" && <ImportantInfo />}
        </main>
      </div>
      {dialogOpen && (
        <ReminderDialog
          defaultRepeatFrequency="never"
          isSaving={isCreating}
          onClose={() => setDialogOpen(false)}
          onCreate={onCreateReminder}
        />
      )}
    </div>
  );
}
