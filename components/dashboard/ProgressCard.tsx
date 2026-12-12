import { Sparkles } from "lucide-react";
import styles from "./ProgressCard.module.css";

type ProgressCardProps = {
  completedCount: number;
  missedCount: number;
  remainingCount: number;
  overdueCount: number;
  totalCount: number;
};

export default function ProgressCard({
  completedCount,
  missedCount,
  remainingCount,
  overdueCount,
  totalCount,
}: ProgressCardProps) {
  const percentage = totalCount
    ? Math.round((completedCount / totalCount) * 100)
    : 0;

  return (
    <section
      aria-labelledby="progress-heading"
      className={styles.card}
      id="progress"
    >
      <p className={styles.eyebrow}>KEEP GOING</p>
      <h2 id="progress-heading">DAILY PROGRESS</h2>
      <div className={styles.stats}>
        <div
          aria-label={`${percentage}% of tasks completed`}
          className={styles.chart}
          role="img"
          style={{
            background: `conic-gradient(var(--lime) 0% ${percentage}%, #e5e3dd ${percentage}% 100%)`,
          }}
        >
          <div className={styles.chartCenter}>
            <strong>{percentage}%</strong>
            <small>DONE</small>
          </div>
        </div>
        <ul className={styles.legend}>
          <li>
            <i className={styles.doneSwatch} />
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </li>
          <li>
            <i className={styles.remainingSwatch} />
            <span>Remaining</span>
            <strong>{remainingCount}</strong>
          </li>
          <li>
            <i className={styles.overdueSwatch} />
            <span>Overdue</span>
            <strong>{overdueCount}</strong>
          </li>
          <li>
            <i className={styles.missedSwatch} />
            <span>Missed</span>
            <strong>{missedCount}</strong>
          </li>
        </ul>
      </div>
      <p className={styles.encouragement}>
        <Sparkles aria-hidden="true" size={16} />
        One task at a time. You’ve got this!
      </p>
    </section>
  );
}
