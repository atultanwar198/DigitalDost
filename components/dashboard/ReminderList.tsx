import { useMemo } from "react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  Clock3,
  Heart,
  MoreHorizontal,
  Pill,
  Repeat,
} from "lucide-react";
import type { Reminder } from "@/lib/supabase";
import type { ReminderCategory, ReminderPriority } from "@/lib/task-types";
import { TASK_CATEGORIES } from "@/lib/task-options";
import styles from "./ReminderList.module.css";

export type ReminderFilter =
  | "today"
  | "upcoming"
  | "completed"
  | "daily"
  | "all";

type ReminderListProps = {
  reminders: Reminder[];
  heading: string;
  search: string;
  now: number;
  filter: ReminderFilter;
  onFilterChange: (filter: ReminderFilter) => void;
  onAddTask: () => void;
  onViewAll: () => void;
  onToggle: (reminder: Reminder, isDone: boolean) => void;
  onDelete: (reminder: Reminder) => void;
  showDate: boolean;
};

const filters: { label: string; value: ReminderFilter }[] = [
  { label: "Today", value: "today" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Completed", value: "completed" },
  { label: "Daily", value: "daily" },
];

const categoryIcons = {
  college: BookOpen,
  office: Briefcase,
  personal: Heart,
  health: Pill,
} satisfies Record<ReminderCategory, typeof BookOpen>;

const categoryTones = {
  college: styles.college,
  office: styles.office,
  personal: styles.personal,
  health: styles.health,
} satisfies Record<ReminderCategory, string>;

const categoryRows = {
  college: styles.collegeRow,
  office: styles.officeRow,
  personal: styles.personalRow,
  health: styles.healthRow,
} satisfies Record<ReminderCategory, string>;

const categoryPills = {
  college: styles.collegePill,
  office: styles.officePill,
  personal: styles.personalPill,
  health: styles.healthPill,
} satisfies Record<ReminderCategory, string>;

const priorityTones = {
  low: styles.lowPriority,
  medium: styles.mediumPriority,
  high: styles.highPriority,
} satisfies Record<ReminderPriority, string>;

function formatTime(value: string, showDate: boolean) {
  return new Intl.DateTimeFormat(undefined, {
    ...(showDate
      ? { weekday: "short", month: "short", day: "numeric" }
      : {}),
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function isToday(value: string) {
  const date = new Date(value);
  const today = new Date();
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
}

export default function ReminderList({
  reminders,
  heading,
  search,
  now,
  filter,
  onFilterChange,
  onAddTask,
  onViewAll,
  onToggle,
  onDelete,
  showDate,
}: ReminderListProps) {
  const visibleReminders = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return reminders.filter((reminder) => {
      const matchesSearch =
        !query ||
        reminder.title.toLocaleLowerCase().includes(query) ||
        (reminder.notes ?? "").toLocaleLowerCase().includes(query) ||
        Object.values(reminder.category_details)
          .join(" ")
          .toLocaleLowerCase()
          .includes(query) ||
        TASK_CATEGORIES[reminder.category].label
          .toLocaleLowerCase()
          .includes(query) ||
        reminder.priority.includes(query);
      if (!matchesSearch) return false;
      if (filter === "all") return true;
      if (filter === "completed") return reminder.is_done;
      if (filter === "daily")
        return reminder.repeat_frequency === "daily" && !reminder.is_done;
      if (filter === "upcoming")
        return (
          !reminder.is_done &&
          !isToday(reminder.remind_at) &&
          new Date(reminder.remind_at).getTime() > now
        );
      return !reminder.is_done && isToday(reminder.remind_at);
    });
  }, [filter, now, reminders, search]);

  return (
    <section
      aria-labelledby="tasks-heading"
      className={styles.section}
      id="tasks"
    >
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>GET IT DONE</p>
          <h2 id="tasks-heading">{heading}</h2>
        </div>
        <div aria-label="Filter tasks" className={styles.tabs} role="tablist">
          {filters.map(({ label, value }) => (
            <button
              aria-selected={filter === value}
              className={`${styles.tab} ${filter === value ? styles.selected : ""}`}
              key={value}
              onClick={() => onFilterChange(value)}
              role="tab"
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {visibleReminders.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>
            <Check size={22} />
          </span>
          <h3>
            {reminders.length
              ? "Nothing here right now"
              : "Your list is a blank canvas."}
          </h3>
          <p>
            {search
              ? "Try another search to find the task you’re looking for."
              : "Add a task when something comes to mind. You can focus on it when the time is right."}
          </p>
          <button
            className={styles.emptyAction}
            onClick={search ? onViewAll : onAddTask}
            type="button"
          >
            {search ? "SHOW ALL TASKS" : "ADD YOUR FIRST TASK"}
            <ArrowRight size={14} />
          </button>
        </div>
      ) : (
        <ul className={styles.list}>
          {visibleReminders.map((reminder) => {
            const CategoryIcon = categoryIcons[reminder.category];
            const detailSummary = Object.values(reminder.category_details)
              .filter(Boolean)
              .join(" · ");
            const description = [detailSummary, reminder.notes]
              .filter(Boolean)
              .join(" · ");
            const deliveryStatus = reminder.telegram_delivery?.status;
            const statusLabel =
              deliveryStatus === "sent"
                ? "Sent to Telegram"
                : deliveryStatus === "failed"
                  ? "Delivery failed"
                  : null;
            const statusTone =
              deliveryStatus === "failed" ? styles.statusFailed : styles.statusSent;
            return (
            <li
              className={`${styles.row} ${categoryRows[reminder.category]}`}
              key={reminder.id}
            >
              <button
                aria-label={reminder.is_done ? "Mark as not done" : "Mark as done"}
                aria-pressed={reminder.is_done}
                className={`${styles.checkbox} ${reminder.is_done ? styles.checked : ""}`}
                onClick={() => onToggle(reminder, !reminder.is_done)}
                type="button"
              >
                {reminder.is_done && <Check size={14} />}
              </button>
              <span className={`${styles.taskMark} ${categoryTones[reminder.category]}`}>
                <CategoryIcon aria-hidden="true" size={19} />
              </span>
              <div className={styles.taskText}>
                <strong className={reminder.is_done ? styles.completed : ""}>
                  {reminder.title}
                </strong>
                <span className={styles.taskMeta}>
                  <span
                    className={
                      reminder.is_done
                        ? styles.statusDone
                        : styles.statusPending
                    }
                  >
                    {reminder.is_done ? "Done" : "Not done"}
                  </span>
                  <span
                    className={`${styles.categoryPill} ${categoryPills[reminder.category]}`}
                  >
                    {TASK_CATEGORIES[reminder.category].label}
                  </span>
                  <span className={priorityTones[reminder.priority]}>
                    {reminder.priority} priority
                  </span>
                  {reminder.repeat_frequency !== "never" && (
                    <span className={styles.repeatLabel}>
                      <Repeat size={11} />
                      {reminder.repeat_frequency}
                    </span>
                  )}
                  {statusLabel && (
                    <span className={`${styles.deliveryStatus} ${statusTone}`}>
                      {statusLabel}
                    </span>
                  )}
                </span>
                <span className={styles.taskDescription} title={description}>
                  {description || "No extra details"}
                </span>
              </div>
              <span className={styles.time}>
                <Clock3 size={15} />
                {formatTime(reminder.remind_at, showDate)}
              </span>
              <details className={styles.more}>
                <summary
                  aria-label={`More options for ${reminder.title}`}
                  className={styles.moreButton}
                  title="More options"
                >
                  <MoreHorizontal size={19} />
                </summary>
                <button
                  className={styles.deleteButton}
                  onClick={() => onDelete(reminder)}
                  type="button"
                >
                  Delete task
                </button>
              </details>
            </li>
            );
          })}
        </ul>
      )}

      <button className={styles.viewAll} onClick={onViewAll} type="button">
        VIEW ALL TASKS <ArrowRight size={17} />
      </button>
    </section>
  );
}
