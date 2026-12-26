import { getLocalDateString, type SleepRecordInput } from "@/lib/sleep";
import type { ActiveSleepSession } from "./types";

export const activeSleepStorageKey = "digitaldost-active-sleep";

export const feelingLabels: Record<number, string> = {
  1: "Poor",
  2: "Tired",
  3: "Okay",
  4: "Rested",
  5: "Refreshed",
};

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return `${hours}h ${String(remaining).padStart(2, "0")}m`;
}

export function formatClock(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
}

export function formatMinutes(minutes: number) {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const mins = normalized % 60;
  return `${hours % 12 || 12}:${String(mins).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
}

export function minutesToTime(minutes: number) {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(normalized / 60)).padStart(2, "0")}:${String(normalized % 60).padStart(2, "0")}`;
}

export function getCurrentTimeValue(date: Date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function formatDateHeading(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatRecordDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(year, month - 1, day));
}

export function changeMonth(date: Date, offset: number) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}

export function moveDate(date: string, offset: number) {
  const [year, month, day] = date.split("-").map(Number);
  const next = new Date(year, month - 1, day + offset);
  return getLocalDateString(next);
}

export function createEmptyForm(recordDate: string): SleepRecordInput {
  return {
    recordDate,
    sleepStart: "22:45",
    wakeTime: "06:45",
    sleepQuality: 4,
    extraSleepMinutes: 0,
  };
}

export function readActiveSleepSession(): ActiveSleepSession | null {
  try {
    const savedSession = window.localStorage.getItem(activeSleepStorageKey);
    if (!savedSession) return null;

    const parsed: unknown = JSON.parse(savedSession);
    if (typeof parsed !== "object" || parsed === null) {
      window.localStorage.removeItem(activeSleepStorageKey);
      return null;
    }

    const session = parsed as Record<string, unknown>;
    if (
      typeof session.sleepStart !== "string" ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(session.sleepStart) ||
      typeof session.recordDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(session.recordDate) ||
      typeof session.startedAt !== "number" ||
      !Number.isFinite(session.startedAt)
    ) {
      window.localStorage.removeItem(activeSleepStorageKey);
      return null;
    }

    return {
      sleepStart: session.sleepStart,
      recordDate: session.recordDate,
      startedAt: session.startedAt,
    };
  } catch {
    return null;
  }
}
