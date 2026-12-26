import { ChevronLeft, ChevronRight } from "lucide-react";
import type { SleepRecord } from "@/lib/sleep";
import SleepCycleChart from "./SleepCycleChart";
import {
  changeMonth,
  formatDateHeading,
  formatDuration,
  formatRecordDate,
  moveDate,
} from "./utils";
import styles from "./Sleep.module.css";

type SleepCycleCardProps = {
  averageDuration: number;
  displayMonth: Date;
  monthRecords: SleepRecord[];
  selectedDate: string;
  onMonthChange: (offset: number) => void;
  onDateChange: (date: string) => void;
};

export default function SleepCycleCard({
  averageDuration,
  displayMonth,
  monthRecords,
  selectedDate,
  onMonthChange,
  onDateChange,
}: SleepCycleCardProps) {
  const daysInMonth = new Date(
    displayMonth.getFullYear(),
    displayMonth.getMonth() + 1,
    0,
  ).getDate();

  return (
    <section className={styles.cycleCard} aria-labelledby="cycle-heading">
      <div className={styles.cycleHeader}>
        <div>
          <p>YOUR MONTHLY OVERVIEW</p>
          <h2 id="cycle-heading">Sleep cycle &amp; schedule</h2>
        </div>
      </div>
      <div className={styles.cycleBody}>
        <SleepCycleChart
          daysInMonth={daysInMonth}
          monthRecords={monthRecords}
          selectedDate={selectedDate}
        />
      </div>
      <div className={styles.cycleFooter}>
        <div className={styles.cycleNavigation}>
          <button
            className={styles.monthButton}
            onClick={() => onMonthChange(-1)}
            type="button"
            aria-label={`Previous month: ${formatDateHeading(changeMonth(displayMonth, -1))}`}
          >
            <ChevronLeft size={16} />
            <span>{formatDateHeading(changeMonth(displayMonth, -1))}</span>
          </button>
          <div className={styles.cycleDateGroup}>
            <span className={styles.monthPill}>
              {formatDateHeading(displayMonth)} · {daysInMonth} days
            </span>
            <div className={styles.dateControls}>
              <button
                aria-label="Previous day"
                onClick={() => onDateChange(moveDate(selectedDate, -1))}
                type="button"
              >
                <ChevronLeft size={14} />
              </button>
              <strong>{formatRecordDate(selectedDate)}</strong>
              <button
                aria-label="Next day"
                onClick={() => onDateChange(moveDate(selectedDate, 1))}
                type="button"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
          <button
            className={styles.monthButton}
            onClick={() => onMonthChange(1)}
            type="button"
            aria-label={`Next month: ${formatDateHeading(changeMonth(displayMonth, 1))}`}
          >
            <span>{formatDateHeading(changeMonth(displayMonth, 1))}</span>
            <ChevronRight size={16} />
          </button>
        </div>
        <div className={styles.cycleLegend} aria-label="Chart legend">
          <span>
            <i className={styles.targetDot} />
            8h target
          </span>
          <span>
            <i className={styles.actualDot} />
            Sleep logged
          </span>
          <span>
            <i className={styles.debtDot} />
            Restorative night
          </span>
          <span>
            <i className={styles.napDot} />
            Other night
          </span>
        </div>
        <div className={styles.cycleSummary}>
          <span>Avg. {formatDuration(averageDuration)}</span>
          <span>{monthRecords.length} nights logged</span>
        </div>
      </div>
    </section>
  );
}
