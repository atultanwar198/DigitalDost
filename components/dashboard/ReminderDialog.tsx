"use client";

import { FormEvent, useState } from "react";
import { X } from "lucide-react";
import { localDateTimeValue } from "@/lib/reminder-format";
import styles from "./ReminderDialog.module.css";

type ReminderDialogProps = {
  isSaving: boolean;
  onClose: () => void;
  onCreate: (
    title: string,
    notes: string,
    remindAt: string,
  ) => Promise<boolean>;
};

export default function ReminderDialog({
  isSaving,
  onClose,
  onCreate,
}: ReminderDialogProps) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [remindAt, setRemindAt] = useState(() =>
    localDateTimeValue(new Date(Date.now() + 60 * 60 * 1000)),
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await onCreate(title, notes, remindAt)) onClose();
  }

  return (
    <div className={styles.backdrop} onMouseDown={onClose}>
      <section
        aria-labelledby="dialog-heading"
        aria-modal="true"
        className={styles.dialog}
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className={styles.heading}>
          <div>
            <p className={styles.eyebrow}>MAKE IT HAPPEN</p>
            <h2 id="dialog-heading">Add a task</h2>
          </div>
          <button
            aria-label="Close dialog"
            className={styles.close}
            onClick={onClose}
            type="button"
          >
            <X size={19} />
          </button>
        </div>
        <p className={styles.subtitle}>Give future you a gentle nudge.</p>
        <form className={styles.form} onSubmit={handleSubmit}>
          <label htmlFor="reminder-title">What should you remember?</label>
          <input
            autoFocus
            id="reminder-title"
            maxLength={120}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Call the dentist"
            required
            value={title}
          />
          <label htmlFor="reminder-time">When should we remind you?</label>
          <input
            id="reminder-time"
            onChange={(event) => setRemindAt(event.target.value)}
            required
            type="datetime-local"
            value={remindAt}
          />
          <label htmlFor="reminder-notes">
            A note for later <span>(optional)</span>
          </label>
          <textarea
            id="reminder-notes"
            maxLength={1000}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Add a little context…"
            rows={3}
            value={notes}
          />
          <button
            className={styles.submit}
            disabled={isSaving || !title.trim() || !remindAt}
            type="submit"
          >
            {isSaving ? "SAVING..." : "SAVE TASK"}
          </button>
        </form>
        <p className={styles.privacy}>
          Your reminders are private and saved to your own space.
        </p>
      </section>
    </div>
  );
}
