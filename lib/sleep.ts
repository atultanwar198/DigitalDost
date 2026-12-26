export type SleepRecord = {
  id: string;
  record_date: string;
  sleep_start: string;
  wake_time: string;
  sleep_quality: number;
  extra_sleep_minutes: number;
  created_at: string;
  updated_at: string;
};

export type SleepRecordInput = {
  recordDate: string;
  sleepStart: string;
  wakeTime: string;
  sleepQuality: number;
  extraSleepMinutes: number;
};

type ParsedSleepRecordInput =
  | { valid: true; input: SleepRecordInput }
  | { valid: false; error: string };

export const sleepQualityLabels: Record<number, string> = {
  1: "Poor",
  2: "Restless",
  3: "Okay",
  4: "Good",
  5: "Restorative",
};

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isValidTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function parseSleepRecordInput(value: unknown): ParsedSleepRecordInput {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { valid: false, error: "Invalid request body." };
  }

  const body = value as Record<string, unknown>;
  const recordDate =
    typeof body.recordDate === "string" ? body.recordDate.trim() : "";
  const sleepStart =
    typeof body.sleepStart === "string" ? body.sleepStart.trim() : "";
  const wakeTime =
    typeof body.wakeTime === "string" ? body.wakeTime.trim() : "";
  const sleepQuality = body.sleepQuality;
  const extraSleepMinutes =
    body.extraSleepMinutes === undefined ? 0 : body.extraSleepMinutes;

  if (!isValidDate(recordDate)) {
    return { valid: false, error: "Choose a valid sleep date." };
  }
  if (!isValidTime(sleepStart) || !isValidTime(wakeTime)) {
    return { valid: false, error: "Enter valid sleep and wake-up times." };
  }
  if (sleepStart === wakeTime) {
    return {
      valid: false,
      error: "Sleep and wake-up times must be different.",
    };
  }
  if (
    typeof sleepQuality !== "number" ||
    !Number.isInteger(sleepQuality) ||
    sleepQuality < 1 ||
    sleepQuality > 5
  ) {
    return { valid: false, error: "Choose a sleep quality from 1 to 5." };
  }
  if (
    typeof extraSleepMinutes !== "number" ||
    !Number.isInteger(extraSleepMinutes) ||
    extraSleepMinutes < 0 ||
    extraSleepMinutes > 1440
  ) {
    return {
      valid: false,
      error: "Extra sleep must be between 0 and 24 hours.",
    };
  }

  return {
    valid: true,
    input: {
      recordDate,
      sleepStart,
      wakeTime,
      sleepQuality,
      extraSleepMinutes,
    },
  };
}

export function getSleepDurationMinutes(sleepStart: string, wakeTime: string) {
  const [startHour, startMinute] = sleepStart.slice(0, 5).split(":").map(Number);
  const [wakeHour, wakeMinute] = wakeTime.slice(0, 5).split(":").map(Number);
  const start = startHour * 60 + startMinute;
  const wake = wakeHour * 60 + wakeMinute;

  return (wake - start + 24 * 60) % (24 * 60);
}

export function getTotalSleepDurationMinutes(
  sleepStart: string,
  wakeTime: string,
  extraSleepMinutes = 0,
) {
  return (
    getSleepDurationMinutes(sleepStart, wakeTime) + extraSleepMinutes
  );
}

export function getLocalDateString(date: Date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
