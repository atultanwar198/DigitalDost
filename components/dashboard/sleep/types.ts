import type { SleepRecord } from "@/lib/sleep";

export type ActiveSleepSession = {
  sleepStart: string;
  recordDate: string;
  startedAt: number;
};

export type SleepCyclePoint = {
  x: number;
  y: number;
  day: number;
  duration: number;
  record: SleepRecord;
};

