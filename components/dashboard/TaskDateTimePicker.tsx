"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
} from "lucide-react";
import styles from "./TaskDateTimePicker.module.css";

type TaskDateTimePickerProps = {
  date: string;
  time: string;
  onChangeDate: (date: string) => void;
  onChangeTime: (time: string) => void;
};

type OpenPicker = "calendar" | "clock" | null;
type Period = "AM" | "PM";

const weekDays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const pad = (value: number) => String(value).padStart(2, "0");

function toDateValue(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function fromDateValue(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(fromDateValue(value));
}

function formatTime(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function TaskDateTimePicker({
  date,
  time,
  onChangeDate,
  onChangeTime,
}: TaskDateTimePickerProps) {
  const pickerId = useId();
  const pickerRef = useRef<HTMLDivElement>(null);
  const calendarTriggerRef = useRef<HTMLButtonElement>(null);
  const clockTriggerRef = useRef<HTMLButtonElement>(null);
  const [openPicker, setOpenPicker] = useState<OpenPicker>(null);
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(fromDateValue(date).getFullYear(), fromDateValue(date).getMonth(), 1),
  );

  const [hourValue, minuteValue] = time.split(":").map(Number);
  const selectedHour = hourValue % 12 || 12;
  const selectedPeriod: Period = hourValue >= 12 ? "PM" : "AM";
  const monthLabel = new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
  }).format(visibleMonth);
  const firstDay = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth(),
    1,
  );
  const calendarStart = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth(),
    1 - ((firstDay.getDay() + 6) % 7),
  );
  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    const day = new Date(calendarStart);
    day.setDate(calendarStart.getDate() + index);
    return day;
  });
  const todayValue = toDateValue(new Date());

  useEffect(() => {
    if (!openPicker) return;

    function closeOnOutsideClick(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Node && !pickerRef.current?.contains(target)) {
        setOpenPicker(null);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [openPicker]);

  function handlePickerKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape" || !openPicker) return;

    event.stopPropagation();
    setOpenPicker(null);
    if (openPicker === "calendar") calendarTriggerRef.current?.focus();
    else clockTriggerRef.current?.focus();
  }

  function updateHour(hour: number, period = selectedPeriod) {
    const hour24 = (hour % 12) + (period === "PM" ? 12 : 0);
    onChangeTime(`${pad(hour24)}:${pad(minuteValue)}`);
  }

  function updatePeriod(period: Period) {
    updateHour(selectedHour, period);
  }

  return (
    <div
      className={styles.pickerFields}
      onKeyDown={handlePickerKeyDown}
      ref={pickerRef}
    >
      <div className={styles.pickerField}>
        <span className={`${styles.pickerLabel} ${styles.dateLabel}`}>
          DUE DATE
        </span>
        <button
          aria-controls={`${pickerId}-calendar`}
          aria-expanded={openPicker === "calendar"}
          aria-haspopup="dialog"
          aria-label={`Choose due date, ${formatDate(date)}`}
          className={`${styles.pickerTrigger} ${styles.dateTrigger}`}
          id={`${pickerId}-date-trigger`}
          onClick={() =>
            setOpenPicker((current) =>
              current === "calendar" ? null : "calendar",
            )
          }
          ref={calendarTriggerRef}
          type="button"
        >
          <CalendarDays aria-hidden="true" size={19} />
          <span>{formatDate(date)}</span>
          <ChevronDown aria-hidden="true" className={styles.triggerChevron} size={16} />
        </button>

        {openPicker === "calendar" && (
          <section
            aria-label="Choose a due date"
            className={styles.calendarPopover}
            id={`${pickerId}-calendar`}
            role="dialog"
          >
            <header className={styles.calendarHeader}>
              <div>
                <span className={styles.calendarEyebrow}>SELECT A DATE</span>
                <h3>{monthLabel}</h3>
              </div>
              <div className={styles.monthControls}>
                <button
                  aria-label="Previous month"
                  onClick={() =>
                    setVisibleMonth(
                      (month) =>
                        new Date(month.getFullYear(), month.getMonth() - 1, 1),
                    )
                  }
                  type="button"
                >
                  <ChevronLeft aria-hidden="true" size={17} />
                </button>
                <button
                  aria-label="Next month"
                  onClick={() =>
                    setVisibleMonth(
                      (month) =>
                        new Date(month.getFullYear(), month.getMonth() + 1, 1),
                    )
                  }
                  type="button"
                >
                  <ChevronRight aria-hidden="true" size={17} />
                </button>
              </div>
            </header>
            <div aria-hidden="true" className={styles.weekDays}>
              {weekDays.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            <div aria-label="Choose a day" className={styles.calendarGrid} role="group">
              {calendarDays.map((day) => {
                const dayValue = toDateValue(day);
                const isSelected = dayValue === date;
                const isToday = dayValue === todayValue;
                const isCurrentMonth = day.getMonth() === visibleMonth.getMonth();
                return (
                  <button
                    aria-current={isToday ? "date" : undefined}
                    aria-label={formatDate(dayValue)}
                    aria-pressed={isSelected}
                    className={[
                      styles.calendarDay,
                      isSelected ? styles.selectedDay : "",
                      isToday && !isSelected ? styles.today : "",
                      !isCurrentMonth ? styles.otherMonth : "",
                    ].join(" ")}
                    key={dayValue}
                    onClick={() => {
                      onChangeDate(dayValue);
                      setVisibleMonth(
                        new Date(day.getFullYear(), day.getMonth(), 1),
                      );
                      setOpenPicker(null);
                      calendarTriggerRef.current?.focus();
                    }}
                    type="button"
                  >
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
            <button
              className={styles.todayButton}
              onClick={() => {
                onChangeDate(todayValue);
                setVisibleMonth(
                  new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                );
                setOpenPicker(null);
                calendarTriggerRef.current?.focus();
              }}
              type="button"
            >
              GO TO TODAY
            </button>
          </section>
        )}
      </div>

      <div className={styles.pickerField}>
        <span className={`${styles.pickerLabel} ${styles.timeLabel}`}>
          DUE TIME
        </span>
        <button
          aria-controls={`${pickerId}-clock`}
          aria-expanded={openPicker === "clock"}
          aria-haspopup="dialog"
          aria-label={`Choose due time, ${formatTime(time)}`}
          className={`${styles.pickerTrigger} ${styles.timeTrigger}`}
          id={`${pickerId}-time-trigger`}
          onClick={() =>
            setOpenPicker((current) => (current === "clock" ? null : "clock"))
          }
          ref={clockTriggerRef}
          type="button"
        >
          <Clock3 aria-hidden="true" size={19} />
          <span>{formatTime(time)}</span>
          <ChevronDown aria-hidden="true" className={styles.triggerChevron} size={16} />
        </button>

        {openPicker === "clock" && (
          <section
            aria-label="Choose a due time"
            className={styles.clockPopover}
            id={`${pickerId}-clock`}
            role="dialog"
          >
            <header className={styles.clockHeader}>
              <span className={styles.clockFace}>
                <Clock3 aria-hidden="true" size={20} />
              </span>
              <div>
                <span className={styles.clockEyebrow}>SET YOUR TIME</span>
                <strong>{formatTime(time)}</strong>
              </div>
            </header>

            <span className={styles.clockSectionLabel}>HOUR</span>
            <div aria-label="Choose hour" className={styles.hourGrid} role="group">
              {Array.from({ length: 12 }, (_, index) => index + 1).map((hour) => (
                <button
                  aria-label={`${hour} ${selectedPeriod}`}
                  aria-pressed={selectedHour === hour}
                  className={
                    selectedHour === hour ? styles.selectedHour : undefined
                  }
                  key={hour}
                  onClick={() => updateHour(hour)}
                  type="button"
                >
                  {pad(hour)}
                </button>
              ))}
            </div>

            <div className={styles.clockBottom}>
              <div aria-label="Choose AM or PM" className={styles.periodSwitch} role="group">
                {(["AM", "PM"] as const).map((period) => (
                  <button
                    aria-pressed={selectedPeriod === period}
                    className={
                      selectedPeriod === period ? styles.selectedPeriod : undefined
                    }
                    key={period}
                    onClick={() => updatePeriod(period)}
                    type="button"
                  >
                    {period}
                  </button>
                ))}
              </div>
              <label className={styles.minuteField}>
                <span>MINUTE</span>
                <select
                  aria-label="Choose minute"
                  onChange={(event) =>
                    onChangeTime(`${pad(hourValue)}:${event.target.value}`)
                  }
                  value={pad(minuteValue)}
                >
                  {Array.from({ length: 60 }, (_, minute) => (
                    <option key={minute} value={pad(minute)}>
                      {pad(minute)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button
              className={styles.doneButton}
              onClick={() => {
                setOpenPicker(null);
                clockTriggerRef.current?.focus();
              }}
              type="button"
            >
              DONE
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
