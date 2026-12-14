import { Sparkles } from "lucide-react";
import styles from "./ProgressCard.module.css";

type ProgressCardProps = {
  completedCount: number;
  remainingCount: number;
  totalCount: number;
};

export default function ProgressCard({
  completedCount,
  remainingCount,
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
      <div className={styles.heading}>
        <h2 id="progress-heading">TASK PROGRESS</h2>
        <strong className={styles.percentage}>
          {percentage}
          <span>%</span>
        </strong>
      </div>
      <div className={styles.stats}>
        <div
          aria-label={`${percentage}% of tasks completed`}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={percentage}
          className={styles.track}
          role="progressbar"
        >
          <span className={styles.progress} style={{ width: `${percentage}%` }} />
        </div>
        <div className={styles.counts}>
          <div>
            <span className={styles.doneSwatch} />
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
          <div>
            <span className={styles.remainingSwatch} />
            <span>Remaining</span>
            <strong>{remainingCount}</strong>
          </div>
        </div>
      </div>
      <p className={styles.encouragement}>
        <Sparkles aria-hidden="true" size={16} />
        One task at a time. You’ve got this!
      </p>
    </section>
  );
}
