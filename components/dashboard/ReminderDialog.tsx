"use client";

import { FormEvent, useState } from "react";
import {
  BookOpen,
  Briefcase,
  Check,
  Heart,
  Pill,
  Repeat,
  Sparkles,
  X,
} from "lucide-react";
import type {
  CreateReminderInput,
  ReminderCategory,
  ReminderPriority,
  ReminderRepeat,
} from "@/lib/task-types";
import { localDateTimeValue } from "@/lib/reminder-format";
import { REPEAT_FREQUENCIES, TASK_CATEGORIES } from "@/lib/task-options";
import TaskDateTimePicker from "./TaskDateTimePicker";
import styles from "./ReminderDialog.module.css";

type ReminderDialogProps = {
  defaultRepeatFrequency?: ReminderRepeat;
  isSaving: boolean;
  onClose: () => void;
  onCreate: (input: CreateReminderInput) => Promise<string | null>;
};

const categoryIcons = {
  college: BookOpen,
  office: Briefcase,
  personal: Heart,
  health: Pill,
} satisfies Record<ReminderCategory, typeof BookOpen>;

const categoryStyles = {
  college: styles.college,
  office: styles.office,
  personal: styles.personal,
  health: styles.health,
} satisfies Record<ReminderCategory, string>;

const categoryCardStyles = {
  college: styles.collegeCard,
  office: styles.officeCard,
  personal: styles.personalCard,
  health: styles.healthCard,
} satisfies Record<ReminderCategory, string>;

const categorySelectedStyles = {
  college: styles.collegeSelected,
  office: styles.officeSelected,
  personal: styles.personalSelected,
  health: styles.healthSelected,
} satisfies Record<ReminderCategory, string>;

const priorityStyles = {
  low: styles.lowPriority,
  medium: styles.mediumPriority,
  high: styles.highPriority,
} satisfies Record<ReminderPriority, string>;

const repeatLabels: Record<ReminderRepeat, string> = {
  never: "Never",
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
};

export default function ReminderDialog({
  defaultRepeatFrequency = "never",
  isSaving,
  onClose,
  onCreate,
}: ReminderDialogProps) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDateTime, setDueDateTime] = useState(() =>
    localDateTimeValue(new Date(Date.now() + 60 * 60 * 1000)),
  );
  const [category, setCategory] = useState<ReminderCategory>("college");
  const [priority, setPriority] = useState<ReminderPriority>("medium");
  const [repeatFrequency, setRepeatFrequency] =
    useState<ReminderRepeat>(defaultRepeatFrequency);
  const [formError, setFormError] = useState("");

  const [dueDate, dueTime] = dueDateTime.split("T");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const remindAt = new Date(`${dueDate}T${dueTime}`);
    if (Number.isNaN(remindAt.getTime())) {
      setFormError("Choose a valid date and time.");
      return;
    }

    const input: CreateReminderInput = {
      title: title.trim(),
      notes: notes.trim(),
      remindAt: remindAt.toISOString(),
      category,
      categoryDetails: {},
      priority,
      repeatFrequency,
    };
    const error = await onCreate(input);
    if (error) {
      setFormError(error);
      return;
    }
    onClose();
  }

  return (
    <div className={styles.backdrop} onMouseDown={onClose}>
      <section
        aria-labelledby="dialog-heading"
        aria-modal="true"
        className={styles.dialog}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className={styles.heading}>
          <span className={styles.newBadge}>NEW // 01</span>
          <div className={styles.titleBlock}>
            <p className={styles.eyebrow}>PLAN IT. DO IT.</p>
            <h2 id="dialog-heading">CREATE A TASK</h2>
          </div>
          <button
            aria-label="Close dialog"
            className={styles.close}
            onClick={onClose}
            type="button"
          >
            <X size={21} />
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.titleField}>
            <label htmlFor="reminder-title">WHAT NEEDS TO BE DONE?</label>
            <div className={styles.titleInput}>
              <Sparkles aria-hidden="true" size={19} />
              <input
                autoFocus
                id="reminder-title"
                maxLength={120}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Type your task here..."
                required
                value={title}
              />
              <span>REQUIRED</span>
            </div>
          </div>

          <fieldset className={styles.categoryFieldset}>
            <legend>CHOOSE A CATEGORY</legend>
            <div className={styles.categories}>
              {(Object.keys(TASK_CATEGORIES) as ReminderCategory[]).map(
                (value) => {
                  const Icon = categoryIcons[value];
                  const selected = category === value;
                  return (
                    <button
                      aria-pressed={selected}
                      className={`${styles.categoryButton} ${categoryCardStyles[value]} ${selected ? `${styles.categorySelected} ${categorySelectedStyles[value]}` : ""}`}
                      key={value}
                      onClick={() => setCategory(value)}
                      type="button"
                    >
                      <span className={`${styles.categoryIcon} ${categoryStyles[value]}`}>
                        <Icon aria-hidden="true" size={20} />
                      </span>
                      <span className={styles.categoryName}>
                        {TASK_CATEGORIES[value].label}
                      </span>
                      {selected && (
                        <span className={styles.selectedCheck}>
                          <Check aria-hidden="true" size={14} />
                        </span>
                      )}
                    </button>
                  );
                },
              )}
            </div>
          </fieldset>

          <fieldset className={styles.details}>
            <legend className={styles.visuallyHidden}>
              Task date, time, priority and repeat schedule
            </legend>
            <TaskDateTimePicker
              date={dueDate}
              onChangeDate={(date) =>
                setDueDateTime(`${date}T${dueTime}`)
              }
              onChangeTime={(time) =>
                setDueDateTime(`${dueDate}T${time}`)
              }
              time={dueTime}
            />
            <div className={styles.detailField}>
              <label htmlFor="reminder-priority">PRIORITY</label>
              <select
                className={`${styles.prioritySelect} ${priorityStyles[priority]}`}
                id="reminder-priority"
                onChange={(event) =>
                  setPriority(event.target.value as ReminderPriority)
                }
                value={priority}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className={styles.detailField}>
              <label htmlFor="reminder-repeat">REPEAT</label>
              <span className={styles.selectIcon}>
                <Repeat aria-hidden="true" size={17} />
                <select
                  id="reminder-repeat"
                  onChange={(event) =>
                    setRepeatFrequency(event.target.value as ReminderRepeat)
                  }
                  value={repeatFrequency}
                >
                  {REPEAT_FREQUENCIES.map((frequency) => (
                    <option key={frequency} value={frequency}>
                      {repeatLabels[frequency]}
                    </option>
                  ))}
                </select>
              </span>
            </div>
          </fieldset>

          <div className={styles.notesField}>
            <div className={styles.notesLabel}>
              <label htmlFor="reminder-notes">NOTES</label>
              <span>OPTIONAL</span>
            </div>
            <textarea
              id="reminder-notes"
              maxLength={1000}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Add links, details, or a little context..."
              rows={3}
              value={notes}
            />
          </div>

          {formError && (
            <p className={styles.formError} role="alert">
              {formError}
            </p>
          )}

          <div className={styles.footer}>
            <p>YOUR PLANS, ALL IN ONE PLACE.</p>
            <button
              className={styles.submit}
              disabled={isSaving || !title.trim() || !dueDate || !dueTime}
              type="submit"
            >
              {isSaving ? "SAVING TASK..." : "ADD TASK"}
              <Check aria-hidden="true" size={18} />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
