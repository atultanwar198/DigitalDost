
import { ArrowUpRight, Clock3 } from "lucide-react";
import type { Reminder } from "@/lib/supabase";
import styles from "./NextReminderCard.module.css";

type NextReminderCardProps = {
  reminders?: Reminder[];
};

export default function NextReminderCard({
  reminders = [],
}: NextReminderCardProps) {
  // Get the current date and time
  const now = new Date();

  // Find the nearest upcoming reminder
  const reminder = reminders
    .filter((item) => {
      const remindDate = new Date(item.remind_at);
      return !isNaN(remindDate.getTime()) && remindDate > now;
    })
    .sort(
      (a, b) =>
        new Date(a.remind_at).getTime() -
        new Date(b.remind_at).getTime()
    )[0];

  const remindDate = reminder
    ? new Date(reminder.remind_at)
    : null;

  // Format reminder time
  const time = remindDate
    ? new Intl.DateTimeFormat(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      }).format(remindDate)
    : null;

  // Format reminder date
  const getReminderDate = (date: Date) => {
    const today = new Date();
    const tomorrow = new Date();

    tomorrow.setDate(today.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    }

    if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    }

    return new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  return (
    <section
      aria-labelledby="next-heading"
      className={styles.card}
      id="up-next"
    >
      <div className={styles.cardHeader}>
        <p>UP NEXT</p>

        <span>
          {reminder ? (
            <Clock3 size={13} />
          ) : (
            <ArrowUpRight size={13} />
          )}
        </span>
      </div>

      <div className={styles.body}>
        {reminder && remindDate ? (
          <>
            <div className={styles.time}>
              <strong>{time}</strong>
              <small>{getReminderDate(remindDate)}</small>
            </div>

            <div className={styles.task}>
              <h2 id="next-heading">{reminder.title}</h2>

              <p>
                {reminder.notes || "A little reminder for later."}
              </p>
            </div>
          </>
        ) : (
          <div className={styles.noTask}>
            <h2 id="next-heading">All caught up.</h2>
            <p>Your next task will show up here.</p>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <span className={styles.spark}>✳</span>
        A small step is still progress.
      </div>
    </section>
  );
}
