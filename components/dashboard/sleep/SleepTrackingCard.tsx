"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Moon, Sun, Sparkles, Check, Clock3 } from "lucide-react";
import type { SleepRecord } from "@/lib/sleep";
import type { ActiveSleepSession } from "./types";
import { formatClock, getCurrentTimeValue } from "./utils";
import styles from "./Sleep.module.css";

type SleepTrackingCardProps = {
  activeSleep: ActiveSleepSession | null;
  completedSleep: boolean;
  currentTime: Date;
  saving: boolean;
  selectedRecord?: SleepRecord;
  onStart: () => void;
  onFinish: () => void;
};

export default function SleepTrackingCard({
  activeSleep,
  completedSleep,
  currentTime,
  saving,
  selectedRecord,
  onStart,
  onFinish,
}: SleepTrackingCardProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const currentTimeValue = getCurrentTimeValue(currentTime);

  const state = activeSleep
    ? "active"
    : completedSleep
      ? "completed"
      : "ready";

  const stateClass = {
    active: styles.trackingCardActive,
    completed: styles.trackingCardCompleted,
    ready: styles.trackingCardReady,
  }[state];

  const heading = {
    active: "Deep in Dreamland",
    completed: "Good morning!",
    ready: "Ready to sleep?",
  }[state];

  const description = {
    active: "Your sleep session is being tracked.",
    completed: selectedRecord
      ? `Session complete · Woke at ${formatClock(selectedRecord.wake_time)}`
      : "Your sleep session is complete.",
    ready: "Unwind and start tracking your nightly rest.",
  }[state];

  return (
    <motion.article
      className={`${styles.sleepCard} ${stateClass}`}
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      aria-label="Sleep session tracker"
    >
      {/* Decorative background */}
      <div className={styles.sleepGlow} aria-hidden="true" />

      <div className={styles.sleepStars} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>

      <div className={styles.sleepCardContent}>
        <div className={styles.sleepCardTop}>
          <div className={styles.sleepEyebrow}>
            <Moon size={15} />
            <span>Sleep tracker</span>
          </div>

          <div className={styles.sleepStatus}>
            <span className={styles.sleepStatusDot} />
            {state === "active"
              ? "Active"
              : state === "completed"
                ? "Completed"
                : "Ready"}
          </div>
        </div>

        <div className={styles.sleepHero}>
          <div className={styles.sleepCopy}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={state}
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0 : 0.18 }}
              >
                <h2 className={styles.sleepHeading}>{heading}</h2>
                <p className={styles.sleepDescription}>{description}</p>
              </motion.div>
            </AnimatePresence>

           
          </div>

          <div className={styles.sleepArt} aria-hidden="true">
            <div className={styles.sleepArtHalo} />
            <Sparkles className={styles.sleepSparkle} size={21} />
            <Image
              className={styles.sleepArtImage}
              src={
                state === "completed"
                  ? "/images/Sleep/Wake-up.png"
                  : "/images/Sleep/falling-asleep.png"
              }
              width={1200}
              height={900}
              sizes="(max-width: 480px) 120px, 190px"
              alt=""
            />
          </div>
        </div>

        <div className={styles.sleepActions}>
          <motion.button
            type="button"
            className={`${styles.sleepButton} ${styles.sleepStart}`}
            disabled={Boolean(activeSleep) || saving}
            onClick={onStart}
            whileHover={
              reducedMotion || activeSleep || saving ? undefined : { y: -2 }
            }
            whileTap={
              reducedMotion || activeSleep || saving ? undefined : { scale: 0.97 }
            }
          >
            <span className={styles.sleepButtonIcon}>
              <Moon size={19} />
            </span>
            <span className={styles.sleepButtonText}>
              <strong>{state === "completed" ? "Start sleep" : "I’m asleep"}</strong>
              <small>
                {formatClock(activeSleep?.sleepStart ?? currentTimeValue)}
              </small>
            </span>
          </motion.button>

          <motion.button
            type="button"
            className={`${styles.sleepButton} ${styles.sleepWake}`}
            disabled={!activeSleep || saving}
            onClick={onFinish}
            whileHover={
              reducedMotion || !activeSleep || saving ? undefined : { y: -2 }
            }
            whileTap={
              reducedMotion || !activeSleep || saving ? undefined : { scale: 0.97 }
            }
          >
            <span className={styles.sleepButtonIcon}>
              <Sun size={20} />
            </span>
            <span className={styles.sleepButtonText}>
              <strong>
                {saving ? "Saving..." : state === "completed" ? "Woke up" : "Wake up"}
              </strong>
              <small>
                {formatClock(
                  !activeSleep && state === "completed" && selectedRecord
                    ? selectedRecord.wake_time
                    : currentTimeValue
                )}
              </small>
            </span>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}