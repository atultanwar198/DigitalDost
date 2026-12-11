import { useMemo } from "react";
import { ArrowRight, Check, Clock3, MoreHorizontal } from "lucide-react";
import type { Reminder } from "@/lib/supabase";
import styles from "./ReminderList.module.css";

export type ReminderFilter = "today" | "upcoming" | "completed" | "all";

type ReminderListProps = {
  reminders: Reminder[];
  search: string;
  now: number;
  filter: ReminderFilter;
  onFilterChange: (filter: ReminderFilter) => void;
  onAddTask: () => void;
  onViewAll: () => void;
  onToggle: (reminder: Reminder, isDone: boolean) => void;
  onDelete: (reminder: Reminder) => void;
};

const filters: { label: string; value: ReminderFilter }[] = [
  { label: "Today", value: "today" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Completed", value: "completed" },
];

function formatTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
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
  search,
  now,
  filter,
  onFilterChange,
  onAddTask,
  onViewAll,
  onToggle,
  onDelete,
}: ReminderListProps) {
  const visibleReminders = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return reminders.filter((reminder) => {
      const matchesSearch =
        !query ||
        reminder.title.toLocaleLowerCase().includes(query) ||
        (reminder.notes ?? "").toLocaleLowerCase().includes(query);
      if (!matchesSearch) return false;
      if (filter === "all") return true;
      if (filter === "completed") return reminder.is_done;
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
          <h2 id="tasks-heading">MY TASKS</h2>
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
          {visibleReminders.map((reminder, index) => (
            <li className={styles.row} key={reminder.id}>
              <button
                aria-label={
                  reminder.is_done ? "Mark as not done" : "Mark as done"
                }
                aria-pressed={reminder.is_done}
                className={`${styles.checkbox} ${reminder.is_done ? styles.checked : ""}`}
                onClick={() => onToggle(reminder, !reminder.is_done)}
                type="button"
              >
                {reminder.is_done && <Check size={14} />}
              </button>
              <span
                className={`${styles.taskMark} ${styles[`tone${index % 4}`]}`}
              >
                <Check size={19} />
              </span>
              <div className={styles.taskText}>
                <strong className={reminder.is_done ? styles.completed : ""}>
                  {reminder.title}
                </strong>
                <span>{reminder.notes || "PERSONAL"}</span>
              </div>
              <span className={styles.time}>
                <Clock3 size={15} />
                {formatTime(reminder.remind_at)}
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
          ))}
        </ul>
      )}

      <button className={styles.viewAll} onClick={onViewAll} type="button">
        VIEW ALL TASKS <ArrowRight size={17} />
      </button>
    </section>
  );
}
