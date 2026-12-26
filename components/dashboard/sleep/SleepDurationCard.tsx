import Image from "next/image";
import {
  sleepQualityLabels,
  type SleepRecord,
} from "@/lib/sleep";
import type { ActiveSleepSession } from "./types";
import { formatDuration } from "./utils";
import styles from "./Sleep.module.css";

type SleepDurationCardProps = {
  activeSleep: ActiveSleepSession | null;
  duration: number;
  percent: number;
  selectedRecord?: SleepRecord;
};

export default function SleepDurationCard({
  activeSleep,
  duration,
  selectedRecord,
}: SleepDurationCardProps) {
  const hasData = Boolean(activeSleep || selectedRecord);

  const status = activeSleep
    ? "Sleeping"
    : selectedRecord
      ? `${sleepQualityLabels[selectedRecord.sleep_quality]} sleep`
      : "No sleep recorded";

  return (
    <article className={styles.sleepScene}>
      <p className={styles.sceneLabel}>Sleep time</p>

      <div className={styles.sceneArt}>
        <Image
          src="/images/Sleep/Spiderman sleeping.png"
          alt="Spider-Man sleeping "
          fill
          sizes="(max-width: 480px) 160px, 220px"
          className={styles.sceneImage}
        />
      </div>

      <strong className={styles.sceneTime}>
        {hasData ? formatDuration(duration) : "—"}
      </strong>

      <span className={styles.sceneQuality}>
        {activeSleep && <i className={styles.sceneLiveDot} />}
        {status}
      </span>

      
    </article>
  );
}