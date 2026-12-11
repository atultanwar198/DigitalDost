import { ArrowUpRight, Clock3 } from "lucide-react";
import type { Reminder } from "@/lib/supabase";
import styles from "./NextReminderCard.module.css";

type NextReminderCardProps = {
  reminder?: Reminder;
};

export default function NextReminderCard({ reminder }: NextReminderCardProps) {
  const remindDate = reminder ? new Date(reminder.remind_at) : null;
  const time = remindDate
    ? new Intl.DateTimeFormat(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      }).format(remindDate)
    : null;
  const date = remindDate
    ? new Intl.DateTimeFormat(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
      }).format(remindDate)
    : null;

  return (
    <section
      aria-labelledby="next-heading"
      className={styles.card}
      id="up-next"
    >
      <div className={styles.cardHeader}>
        <p>UP NEXT</p>
        <span>
          {reminder ? <Clock3 size={13} /> : <ArrowUpRight size={13} />}
        </span>
      </div>
      <div className={styles.body}>
        {reminder ? (
          <>
            <div className={styles.time}>
              <strong>{time}</strong>
              <small>{date}</small>
            </div>
            <div className={styles.task}>
              <h2 id="next-heading">{reminder.title}</h2>
              <p>{reminder.notes || "A little reminder for later."}</p>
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
        <span className={styles.spark}>✳</span>A small step is still progress.
      </div>
    </section>
  );
}
