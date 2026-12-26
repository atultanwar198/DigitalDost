"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  getLocalDateString,
  getTotalSleepDurationMinutes,
  type SleepRecord,
  type SleepRecordInput,
} from "@/lib/sleep";
import QuickAddTimeSection from "./sleep/QuickAddTimeSection";
import QuickSleepLogForm from "./sleep/QuickSleepLogForm";
import SleepCycleCard from "./sleep/SleepCycleCard";
import SleepDurationCard from "./sleep/SleepDurationCard";
import SleepTrackingCard from "./sleep/SleepTrackingCard";
import {
  activeSleepStorageKey,
  changeMonth,
  createEmptyForm,
  formatDateHeading,
  formatDuration,
  formatRecordDate,
  getCurrentTimeValue,
  minutesToTime,
  readActiveSleepSession,
} from "./sleep/utils";
import type { ActiveSleepSession } from "./sleep/types";
import styles from "./sleep/Sleep.module.css";

export default function Sleep() {
  const [records, setRecords] = useState<SleepRecord[]>([]);
  const [form, setForm] = useState<SleepRecordInput>(() =>
    createEmptyForm(getLocalDateString()),
  );
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateString());
  const [displayMonth, setDisplayMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [activeSleep, setActiveSleep] = useState<ActiveSleepSession | null>(
    null,
  );
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const savedSession = readActiveSleepSession();
        if (savedSession) {
          setActiveSleep(savedSession);
          setSelectedDate(savedSession.recordDate);
          setForm((current) => ({
            ...current,
            recordDate: savedSession.recordDate,
            sleepStart: savedSession.sleepStart,
          }));
        }

        const sleepResponse = await fetch("/api/sleep", { cache: "no-store" });
        const sleepResult: { records?: SleepRecord[]; error?: string } =
          await sleepResponse.json();
        if (!sleepResponse.ok || !Array.isArray(sleepResult.records)) {
          throw new Error(sleepResult.error || "Couldn't load sleep records.");
        }

        if (active) {
          setRecords(sleepResult.records);
          const today = getLocalDateString();
          const todayRecord = sleepResult.records.find(
            (record) => record.record_date === today,
          );
          if (savedSession) {
            const activeRecord = sleepResult.records.find(
              (record) => record.record_date === savedSession.recordDate,
            );
            setForm((current) => ({
              ...current,
              recordDate: savedSession.recordDate,
              sleepStart: savedSession.sleepStart,
              wakeTime:
                activeRecord?.wake_time.slice(0, 5) ?? current.wakeTime,
              sleepQuality:
                activeRecord?.sleep_quality ?? current.sleepQuality,
              extraSleepMinutes:
                activeRecord?.extra_sleep_minutes ??
                current.extraSleepMinutes,
            }));
          } else {
            const featuredRecord = todayRecord ?? sleepResult.records[0];
            const recordDate = featuredRecord?.record_date ?? today;
            setSelectedDate(recordDate);
            setForm(
              featuredRecord
                ? {
                    recordDate,
                    sleepStart: featuredRecord.sleep_start.slice(0, 5),
                    wakeTime: featuredRecord.wake_time.slice(0, 5),
                    sleepQuality: featuredRecord.sleep_quality,
                    extraSleepMinutes: featuredRecord.extra_sleep_minutes,
                  }
                : createEmptyForm(recordDate),
            );
          }
        }

      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Couldn't load your sleep data.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadData();
    return () => {
      active = false;
    };
  }, []);

  const previewDuration = getTotalSleepDurationMinutes(
    form.sleepStart,
    form.wakeTime,
    form.extraSleepMinutes,
  );
  const selectedRecord = records.find(
    (record) => record.record_date === form.recordDate,
  );
  const completedSleep = !activeSleep && Boolean(selectedRecord);
  const trackedDuration = activeSleep
    ? Math.max(
        0,
        Math.floor((currentTime.getTime() - activeSleep.startedAt) / 60000),
      ) + form.extraSleepMinutes
    : selectedRecord
      ? getTotalSleepDurationMinutes(
          selectedRecord.sleep_start,
          selectedRecord.wake_time,
          selectedRecord.extra_sleep_minutes,
        )
      : 0;
  const trackedPercent = Math.min((trackedDuration / 480) * 100, 100);
  const monthPrefix = `${displayMonth.getFullYear()}-${String(displayMonth.getMonth() + 1).padStart(2, "0")}`;
  const monthRecords = useMemo(
    () => records.filter((record) => record.record_date.startsWith(monthPrefix)),
    [records, monthPrefix],
  );
  const yesterday = new Date(currentTime);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayDate = getLocalDateString(yesterday);
  const yesterdayRecord = records.find(
    (record) => record.record_date === yesterdayDate,
  );
  const averageDuration = monthRecords.length
    ? Math.round(
        monthRecords.reduce(
          (sum, record) =>
            sum +
            getTotalSleepDurationMinutes(
              record.sleep_start,
              record.wake_time,
              record.extra_sleep_minutes,
            ),
          0,
        ) / monthRecords.length,
      )
    : previewDuration;

  function selectRecordDate(date: string) {
    setSelectedDate(date);
    setError("");
    setNotice("");
    const record = records.find((item) => item.record_date === date);
    setForm(
      record
        ? {
            recordDate: date,
            sleepStart: record.sleep_start.slice(0, 5),
            wakeTime: record.wake_time.slice(0, 5),
            sleepQuality: record.sleep_quality,
            extraSleepMinutes: record.extra_sleep_minutes,
          }
        : createEmptyForm(date),
    );
  }

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/sleep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result: { record?: SleepRecord; error?: string } =
        await response.json();
      if (!response.ok || !result.record) {
        throw new Error(result.error || "Couldn't save this sleep record.");
      }
      setRecords((current) =>
        [
          result.record!,
          ...current.filter(
            (record) => record.record_date !== result.record!.record_date,
          ),
        ].sort((a, b) => b.record_date.localeCompare(a.record_date)),
      );
      setNotice(
        `Sleep session saved for ${formatRecordDate(form.recordDate)}.`,
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Couldn't save this sleep record.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function addExtraSleepToYesterday(minutes: 15 | 30 | 60 | 120) {
    if (!yesterdayRecord) {
      setError("Log yesterday's sleep before adding extra sleep.");
      return;
    }

    const extraSleepMinutes = yesterdayRecord.extra_sleep_minutes + minutes;
    if (extraSleepMinutes > 1440) {
      setError("Extra sleep cannot exceed 24 hours for one day.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    try {
      const input: SleepRecordInput = {
        recordDate: yesterdayRecord.record_date,
        sleepStart: yesterdayRecord.sleep_start.slice(0, 5),
        wakeTime: yesterdayRecord.wake_time.slice(0, 5),
        sleepQuality: yesterdayRecord.sleep_quality,
        extraSleepMinutes,
      };
      const response = await fetch("/api/sleep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const result: { record?: SleepRecord; error?: string } =
        await response.json();
      if (!response.ok || !result.record) {
        throw new Error(result.error || "Couldn't add time to yesterday's sleep.");
      }

      const updatedRecord = result.record;
      setRecords((current) =>
        [
          updatedRecord,
          ...current.filter(
            (record) => record.record_date !== updatedRecord.record_date,
          ),
        ].sort((a, b) => b.record_date.localeCompare(a.record_date)),
      );
      setForm((current) =>
        current.recordDate === yesterdayDate
          ? {
              ...current,
              extraSleepMinutes: updatedRecord.extra_sleep_minutes,
            }
          : current,
      );
      setNotice(`${formatDuration(minutes)} added to yesterday's sleep.`);
    } catch (addError) {
      setError(
        addError instanceof Error
          ? addError.message
          : "Couldn't add time to yesterday's sleep.",
      );
    } finally {
      setSaving(false);
    }
  }

  function startSleepTracking() {
    const now = new Date();
    const sleepStart = getCurrentTimeValue(now);
    const recordDate = getLocalDateString(now);
    const existingRecord = records.find(
      (record) => record.record_date === recordDate,
    );
    const session = { sleepStart, recordDate, startedAt: now.getTime() };
    try {
      window.localStorage.setItem(
        activeSleepStorageKey,
        JSON.stringify(session),
      );
    } catch {
      setError("Could not save the active sleep session on this device.");
      return;
    }
    setActiveSleep(session);
    setCurrentTime(now);
    setForm((current) => ({
      ...current,
      recordDate,
      sleepStart,
      wakeTime: minutesToTime(
        (Number(sleepStart.slice(0, 2)) * 60 +
          Number(sleepStart.slice(3)) +
          480) %
          1440,
      ),
      extraSleepMinutes:
        existingRecord?.extra_sleep_minutes ??
        (current.recordDate === recordDate ? current.extraSleepMinutes : 0),
    }));
    setSelectedDate(recordDate);
    setError("");
    setNotice("Sleep tracking started.");
  }

  async function finishSleepTracking() {
    if (!activeSleep || saving) return;
    const now = new Date();
    const wakeTime = getCurrentTimeValue(now);
    setCurrentTime(now);
    if (wakeTime === activeSleep.sleepStart) {
      setError("Wait at least a minute before ending this sleep session.");
      return;
    }

    const input: SleepRecordInput = {
      recordDate: activeSleep.recordDate,
      sleepStart: activeSleep.sleepStart,
      wakeTime,
      sleepQuality: form.sleepQuality,
      extraSleepMinutes: form.extraSleepMinutes,
    };
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/sleep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const result: { record?: SleepRecord; error?: string } =
        await response.json();
      if (!response.ok || !result.record) {
        throw new Error(result.error || "Couldn't save this sleep session.");
      }

      setRecords((current) =>
        [
          result.record!,
          ...current.filter(
            (record) => record.record_date !== result.record!.record_date,
          ),
        ].sort((a, b) => b.record_date.localeCompare(a.record_date)),
      );
      setForm(input);
      setSelectedDate(input.recordDate);
      setActiveSleep(null);
      try {
        window.localStorage.removeItem(activeSleepStorageKey);
      } catch {
        setError(
          "Sleep was saved, but the active session could not be cleared from this device.",
        );
      }
      setNotice(
        `Sleep session saved for ${formatRecordDate(input.recordDate)}.`,
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Couldn't save this sleep session.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={styles.page} aria-labelledby="sleep-heading">
      <header className={styles.pageHeader}>
        <div>
          <p>REST &amp; RECOVERY</p>
          <h1 id="sleep-heading">Sleep tracker</h1>
          <span>Build a clearer picture of your nights, one session at a time.</span>
        </div>
        <span className={styles.headerDate}>
          {formatDateHeading(displayMonth)}
        </span>
      </header>
      {(error || notice) && (
        <div className={error ? styles.error : styles.notice} role="status">
          {error || notice}
        </div>
      )}
      <div className={styles.dashboardGrid}>
        <main className={styles.mainColumn}>
          <section className={styles.metricsGrid} aria-label="Sleep overview">
            <SleepTrackingCard
              activeSleep={activeSleep}
              completedSleep={completedSleep}
              currentTime={currentTime}
              saving={saving}
              selectedRecord={selectedRecord}
              onStart={startSleepTracking}
              onFinish={finishSleepTracking}
            />
            <SleepDurationCard
              activeSleep={activeSleep}
              duration={trackedDuration}
              percent={trackedPercent}
              selectedRecord={selectedRecord}
            />
          </section>
          <SleepCycleCard
            averageDuration={averageDuration}
            displayMonth={displayMonth}
            monthRecords={monthRecords}
            selectedDate={selectedDate}
            onMonthChange={(offset) =>
              setDisplayMonth((current) => changeMonth(current, offset))
            }
            onDateChange={selectRecordDate}
          />
        </main>
        <aside className={styles.sideColumn}>
          <QuickSleepLogForm
            form={form}
            saving={saving}
            loading={loading}
            onSubmit={saveRecord}
            onSelectDate={selectRecordDate}
            onFormChange={(patch) =>
              setForm((current) => ({ ...current, ...patch }))
            }
          />
          <QuickAddTimeSection
            record={yesterdayRecord}
            disabled={loading || saving}
            onAdd={addExtraSleepToYesterday}
          />
        </aside>
      </div>
    </section>
  );
}
