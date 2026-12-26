import { Coffee } from "lucide-react";
import {
  getTotalSleepDurationMinutes,
  type SleepRecord,
} from "@/lib/sleep";
import { formatDuration } from "./utils";

type QuickAddMinutes = 15 | 30 | 60 | 120;

type QuickAddTimeSectionProps = {
  record: SleepRecord | undefined;
  disabled: boolean;
  onAdd: (minutes: QuickAddMinutes) => void;
};

const quickAddOptions: QuickAddMinutes[] = [15, 30, 60, 120];

export default function QuickAddTimeSection({
  record,
  disabled,
  onAdd,
}: QuickAddTimeSectionProps) {
  const canAdd = Boolean(record) && !disabled;
  const totalSleepMinutes = record
    ? getTotalSleepDurationMinutes(
        record.sleep_start,
        record.wake_time,
        record.extra_sleep_minutes,
      )
    : 0;

  return (
    <section
      className="grid min-w-0 grid-cols-1 gap-3 rounded-2xl border border-[#a78bfa]/20 bg-[var(--sleep-surface)] p-3 shadow-[0_16px_36px_rgba(5,7,27,0.2)] backdrop-blur-[16px] sm:gap-4 sm:p-4"
      aria-labelledby="quick-add-time-heading"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#a78bfa]/15 text-[#c4b5fd] sm:size-10">
          <Coffee size={19} aria-hidden="true" />
        </span>
        <div>
          <h2
            id="quick-add-time-heading"
            className="m-0 text-sm font-semibold text-[#f2f1ff]"
          >
            Quick-add sleep
          </h2>
          <p className="m-0 mt-0.5 text-xs text-[#aeb3d1]">
            Add extra time to yesterday&apos;s sleep.
          </p>
        </div>
      </div>

      {record ? (
        <p className="m-0 text-xs text-[#d3c7ff]" aria-live="polite">
          Yesterday&apos;s total: {formatDuration(totalSleepMinutes)}
        </p>
      ) : (
        <p className="m-0 text-xs leading-relaxed text-[#aeb3d1]">
          Log yesterday&apos;s sleep first to enable quick-add.
        </p>
      )}

      <div className="grid grid-cols-4 gap-2">
        {quickAddOptions.map((minutes) => (
          <button
            key={minutes}
            type="button"
            aria-label={`Add ${minutes} minutes to yesterday's sleep`}
            disabled={
              !canAdd ||
              (record !== undefined &&
                record.extra_sleep_minutes + minutes > 1440)
            }
            onClick={() => onAdd(minutes)}
            className="rounded-lg border border-[#a78bfa]/25 bg-[#a78bfa]/10 py-2 text-xs font-medium text-[#d3c7ff] transition hover:border-[#a78bfa]/60 hover:bg-[#a78bfa]/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
          >
            +{minutes < 60 ? `${minutes}m` : `${minutes / 60}h`}
          </button>
        ))}
      </div>
    </section>
  );
}
