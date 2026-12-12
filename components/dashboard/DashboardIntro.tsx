import { CalendarDays } from "lucide-react";
import styles from "./DashboardIntro.module.css";

export default function DashboardIntro() {
  return (
    <section className={styles.intro} id="overview">
      <div>
        <p className={styles.date}>
          <CalendarDays aria-hidden="true" size={13} />
          YOUR PERSONAL SPACE
        </p>
        <h1>
          MY DAY, <span>MY FOCUS.</span>
        </h1>
        <p className={styles.subtitle}>
          Your digital dost is ready. Let’s make today count.
        </p>
      </div>
      <div className={styles.note}>
        <span className={styles.noteMark}>D</span>
        <span>
          <strong>YOUR DAY, YOUR PACE</strong>
          <small>One task at a time.</small>
        </span>
      </div>
    </section>
  );
}
