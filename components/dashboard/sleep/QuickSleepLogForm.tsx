import type { FormEvent } from "react";
import {
  Moon,
  Sun,
  Minus,
  Plus,
  CalendarDays,
  CalendarMinus,
  Check,
} from "lucide-react";
import type { SleepRecordInput } from "@/lib/sleep";
import {
  feelingLabels,
  formatMinutes,
  minutesToTime,
} from "./utils";

type QuickSleepLogFormProps = {
  form: SleepRecordInput;
  saving: boolean;
  loading: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onSelectDate: (date: string) => void;
  onFormChange: (patch: Partial<SleepRecordInput>) => void;
};

export default function QuickSleepLogForm({
  form,
  saving,
  loading,
  onSubmit,
  onSelectDate,
  onFormChange,
}: QuickSleepLogFormProps) {
  const sleepStartMinutes =
    Number(form.sleepStart.split(":")[0]) * 60 +
    Number(form.sleepStart.split(":")[1]);
  const wakeTimeMinutes =
    Number(form.wakeTime.split(":")[0]) * 60 +
    Number(form.wakeTime.split(":")[1]);

  // main time
  function adjustTime(
    field: "sleepStart" | "wakeTime",
    current: number,
    change: number,
    min: number,
    max: number,
  ) {
    const next = Math.min(max, Math.max(min, current + change));

    onFormChange({
      [field]: minutesToTime(next),
    });
  }

  // date selecter
  const getLocalDate = (daysAgo = 0) => {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };
  const dateOptions = [
    {
      label: "Today",
      value: getLocalDate(0),
      icon: CalendarDays,
    },
    {
      label: "Yesterday",
      value: getLocalDate(1),
      icon: CalendarMinus,
    },
  ];

  // feeling

  const feelingOptions = [
    { value: 3, emoji: "😴", label: "Tired", description: "Low energy" },
    { value: 4, emoji: "🙂", label: "Okay", description: "Moderate" },
    { value: 5, emoji: "🤩", label: "Refreshed", description: "High energy" },
  ];

  return (
    <form
      className="grid min-w-0 grid-cols-1 gap-2.5 rounded-2xl border border-[var(--sleep-border)] bg-[var(--sleep-surface)] p-3 shadow-[0_16px_36px_rgba(5,7,27,0.2),inset_0_1px_0_rgba(255,255,255,0.035)] backdrop-blur-[16px] sm:gap-3 sm:p-[15px]"
      onSubmit={onSubmit}
    >
      <div className="flex items-center justify-start gap-[9px]">
        <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] bg-[rgba(193,173,255,0.13)] text-[#d1c3ff]">
          <Plus size={17} />
        </span>
        <div>
          <p className="m-0 mb-[3px] text-[0.64rem] font-bold text-[#aeb3d1]">
            Quick log
          </p>
          <h2 className="m-0 text-[0.95rem] font-bold text-[#f7f6ff]">
            Log a sleep session
          </h2>
        </div>
      </div>
      {/* time */}
      <div className="flex gap-2 justify-between  ">
        {[
          {
            label: "Sleep time",
            field: "sleepStart" as const,
            value: sleepStartMinutes,
            min: 1080,
            max: 1439,
            Icon: Moon,
            accent: "#c1adff",
          },
          {
            label: "Wake time",
            field: "wakeTime" as const,
            value: wakeTimeMinutes,
            min: 300,
            max: 780,
            Icon: Sun,
            accent: "#fbbf77",
          },
        ].map(({ label, field, value, min, max, Icon, accent }) => (
          <div
            key={field}
            className="grid min-w-0 gap-1.5 rounded-2xl border
               border-[var(--sleep-border)]
               bg-white/[0.045] p-2.5 sm:gap-2 sm:p-3"
          >
            <div className="flex items-center gap-2">
              <Icon size={16} color={accent} />
              <span className="text-xs font-medium text-[#c9cce3]">
                {label}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label={`Decrease ${label} by 15 minutes`}
                disabled={value <= min}
                onClick={() => adjustTime(field, value, -15, min, max)}
                className="grid size-5 place-items-center rounded-xl
                   border border-white/10 bg-white/[0.06]
                   text-[#f3f2ff] transition-all
                   hover:bg-white/15 active:scale-90
                   disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Minus size={8} />
              </button>

              <strong
                className="text-center text-sm font-semibold tabular-nums"
                style={{ color: accent }}
                aria-live="polite"
              >
                {formatMinutes(value)}
              </strong>

              <button
                type="button"
                aria-label={`Increase ${label} by 15 minutes`}
                disabled={value >= max}
                onClick={() => adjustTime(field, value, 15, min, max)}
                className="grid size-5 place-items-center rounded-xl
                   border border-white/10 bg-white/[0.06]
                   text-[#f3f2ff] transition-all
                   hover:bg-white/15 active:scale-90
                   disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Plus size={8} />
              </button>
            </div>

            <p className="text-center text-[10px] text-[#a4a8c2]">
              15 min per tap
            </p>
          </div>
        ))}
      </div>
      <label className="grid gap-1.5 text-[0.67rem] font-bold text-[#c9cce3]">
        <span>Sleep date</span>
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <div className="grid grid-cols-2 gap-2">
            {dateOptions.map(({ label, value, icon: Icon }) => {
              const selected = form.recordDate === value;

              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectDate(value)}
                  className={`relative flex min-w-0 items-center gap-1.5 rounded-xl border p-2 text-left transition-all duration-200 sm:gap-3 sm:p-3
            active:scale-[0.97] ${
              selected
                ? "border-[#b8a5ff] bg-[#b8a5ff]/15 shadow-[0_0_16px_rgba(184,165,255,0.12)]"
                : "border-[var(--sleep-border)] bg-white/5 hover:bg-white/10"
            }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg sm:h-7 sm:w-7 ${
                      selected
                        ? "bg-[#b8a5ff]/25 text-[#d8ccff]"
                        : "bg-white/5 text-[#a9acc7]"
                    }`}
                  >
                    <Icon size={18} />
                  </span>

                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[10px] font-semibold text-white sm:text-xs">
                      {label}
                    </span>
                    <span className="text-[11px] text-[#a9acc7]">
                      {new Date(`${value}T12:00:00`).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                        },
                      )}
                    </span>
                  </span>

                  {selected && (
                    <Check
                      size={13}
                      className="absolute right-2 top-2 text-[#c1adff]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>
      </label>
      {/* How Feel */}
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-2 text-xs font-bold text-[#c9cce3]">
          How did you feel?
        </legend>

        <div className="grid grid-cols-3 gap-2">
          {feelingOptions.map(({ value, emoji, label, description }) => {
            const selected = form.sleepQuality === value;

            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() => onFormChange({ sleepQuality: value })}
                className={`group relative flex flex-col items-center gap-1.5
            rounded-xl border px-2 py-3 transition-all duration-200 sm:rounded-2xl sm:py-4
            hover:-translate-y-1 active:scale-95 ${
              selected
                ? "border-[#b8a5ff] bg-gradient-to-b from-[#b8a5ff]/25 to-[#b8a5ff]/10 shadow-[0_0_18px_rgba(184,165,255,0.15)]"
                : "border-[var(--sleep-border)] bg-white/5 hover:border-[#b8a5ff]/50 hover:bg-white/10"
            }`}
              >
                {selected && (
                  <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#c1adff] text-[#171329]">
                    <Check size={11} strokeWidth={3} />
                  </span>
                )}

                <span
                  aria-hidden="true"
                  className={`text-3xl transition-transform duration-200 group-hover:scale-110 ${
                    selected ? "scale-110" : ""
                  }`}
                >
                  {emoji}
                </span>

                <span
                  className={`text-xs font-bold ${
                    selected ? "text-[#f5f1ff]" : "text-[#c6c8dd]"
                  }`}
                >
                  {label}
                </span>

                <span className="text-[10px] text-[#a9acc7]">
                  {description}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <button
        className="h-11 cursor-pointer rounded-[10px] border-0 bg-[linear-gradient(120deg,#c1adff,#8b78cd)] text-[0.75rem] font-extrabold text-[#171329] shadow-[0_8px_18px_rgba(6,7,29,0.24)] transition-all duration-150 hover:-translate-y-px hover:bg-[linear-gradient(120deg,#d2c4ff,#a18ee4)] disabled:cursor-wait disabled:opacity-[0.55]"
        disabled={saving || loading}
        type="submit"
      >
        {saving ? "Saving…" : "Log sleep session"}
      </button>
    </form>
  );
}
