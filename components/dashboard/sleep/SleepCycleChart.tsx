import { useId } from "react";
import { getTotalSleepDurationMinutes, type SleepRecord } from "@/lib/sleep";
import type { SleepCyclePoint } from "./types";
import styles from "./Sleep.module.css";

type SleepCycleChartProps = {
  daysInMonth: number;
  monthRecords: SleepRecord[];
  selectedDate: string;
};

const CENTER_X = 250;
const CENTER_Y = 250;
const HOUR_ONE_RADIUS = 72;
const HOUR_STEP = 11.5;
const GOAL_HOUR = 8;
const HOURS = Array.from({ length: 12 }, (_, index) => index + 1);
const SPOKE_START = HOUR_ONE_RADIUS;
const SPOKE_END = HOUR_ONE_RADIUS + (12 - 1) * HOUR_STEP + 9;
const DAY_LABEL_RADIUS = HOUR_ONE_RADIUS + (12 - 1) * HOUR_STEP + 25;

function getRadiusForMinutes(minutes: number): number {
  const hours = Math.min(Math.max(minutes / 60, 0), 12);
  return HOUR_ONE_RADIUS + (hours - 1) * HOUR_STEP;
}

export default function SleepCycleChart({
  daysInMonth,
  monthRecords,
  selectedDate,
}: SleepCycleChartProps) {
  const dotPatternId = `sleep-dot-grid-${useId().replace(/:/g, "")}`;

  const cyclePoints = monthRecords
    .map((record): SleepCyclePoint => {
      const day = Number(record.record_date.slice(-2));
      const duration = getTotalSleepDurationMinutes(
        record.sleep_start,
        record.wake_time,
        record.extra_sleep_minutes,
      );
      const angle = ((day - 1) / daysInMonth) * Math.PI * 2 - Math.PI / 2;
      const radius = getRadiusForMinutes(duration);

      return {
        x: CENTER_X + Math.cos(angle) * radius,
        y: CENTER_Y + Math.sin(angle) * radius,
        day,
        duration,
        record,
      };
    })
    .sort((a, b) => a.day - b.day);

  const activeMonthPrefix = monthRecords[0]?.record_date.slice(0, 7);
  const selectedDay =
    selectedDate &&
    (!activeMonthPrefix || selectedDate.startsWith(activeMonthPrefix))
      ? Number(selectedDate.slice(-2))
      : null;

  return (
    <div className={styles.cycleChart}>
      <svg
        viewBox="0 0 500 500"
        role="img"
        aria-label="Monthly sleep cycle chart"
      >
        {/* Subtle dot-grid overlay (transparent so it blends into --sleep-surface) */}
        <rect width="500" height="500" fill={`url(#${dotPatternId})`} />

        {/* Concentric rings (1–7 thin solid, 8 dashed goal ring matching .targetDot) */}
        {HOURS.map((hour) => {
          const radius = getRadiusForMinutes(hour * 60);
          if (hour === GOAL_HOUR) {
            return (
              <circle
                key={hour}
                cx={CENTER_X}
                cy={CENTER_Y}
                r={radius}
                fill="none"
                stroke="#c1adff"
                strokeWidth="1.35"
                strokeDasharray="6.5 5"
                strokeOpacity="0.88"
              />
            );
          }
          if (hour < 13) {
            return (
              <circle
                key={hour}
                cx={CENTER_X}
                cy={CENTER_Y}
                r={radius}
                fill="none"
                stroke="rgba(174, 179, 209, 0.16)"
                strokeWidth="0.7"
              />
            );
          }
          return null;
        })}

        {/* Radial day spokes and outer day numbers */}
        {Array.from({ length: daysInMonth }).map((_, index) => {
          const dayNumber = index + 1;
          const angle = (index / daysInMonth) * Math.PI * 2 - Math.PI / 2;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const isDayOne = index === 0;
          const isSelectedDay = selectedDay === dayNumber;

          return (
            <g key={dayNumber}>
              <line
                x1={CENTER_X + cos * SPOKE_START}
                y1={CENTER_Y + sin * SPOKE_START}
                x2={CENTER_X + cos * SPOKE_END}
                y2={CENTER_Y + sin * SPOKE_END}
                stroke={
                  isDayOne
                    ? "rgba(232, 231, 247, 0.45)"
                    : "rgba(174, 179, 209, 0.16)"
                }
                strokeWidth={isDayOne ? "0.95" : "0.65"}
              />
              <text
                x={CENTER_X + cos * DAY_LABEL_RADIUS}
                y={CENTER_Y + sin * DAY_LABEL_RADIUS}
                fill={isSelectedDay ? "#f7f6ff" : "#d7d7ed"}
                fontSize="10.5"
                fontWeight={isSelectedDay ? "700" : "500"}
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {dayNumber}
              </text>
            </g>
          );
        })}

        {/* Vertical 1–12 hour ticks and labels along day 1 axis */}
        {HOURS.map((hour) => {
          const y = CENTER_Y - getRadiusForMinutes(hour * 60);
          const isGoal = hour === GOAL_HOUR;

          return (
            <g key={hour}>
              <line
                x1={CENTER_X - 2.8}
                y1={y}
                x2={CENTER_X + 2.8}
                y2={y}
                stroke={isGoal ? "#c1adff" : "rgba(174, 179, 209, 0.42)"}
                strokeWidth={isGoal ? "1" : "0.7"}
              />
              <text
                x={CENTER_X - 6.5}
                y={y}
                fill={isGoal ? "#c1adff" : "#aeb3d1"}
                fontSize="7.5"
                fontWeight={isGoal ? "700" : "500"}
                textAnchor="end"
                dominantBaseline="middle"
              >
                {hour}
              </text>
            </g>
          );
        })}

        {/* Sleep line matching .actualDot */}
        {cyclePoints.length > 1 && (
          <polyline
            points={cyclePoints
              .map((point) => `${point.x},${point.y}`)
              .join(" ")}
            fill="none"
            stroke="#78c5d5"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Daily data dots (#78c5d5 >= 8h, #f0c879 < 8h) */}
        {cyclePoints.map((point) => {
          const isSelected = point.record.record_date === selectedDate;
          const dotColor =
            point.duration >= GOAL_HOUR * 60 ? "#78c5d5" : "#f0c879";
          const hoursLabel = (point.duration / 60).toFixed(1);

          return (
            <g key={point.record.id}>
              <title>{`Day ${point.day}: ${hoursLabel}h`}</title>
              {isSelected && (
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="6.5"
                  fill="none"
                  stroke="#f7f6ff"
                  strokeWidth="1.2"
                  strokeOpacity="0.9"
                />
              )}
              <circle
                cx={point.x}
                cy={point.y}
                r={isSelected ? "3.8" : "2.8"}
                fill={dotColor}
                stroke={isSelected ? "#f7f6ff" : "none"}
                strokeWidth={isSelected ? "1.2" : undefined}
              />
            </g>
          );
        })}

        {/* Inline line-art crescent moon & two sparkle stars */}
        <image
          href="/images/Sleep/moon.png"
          x="160"
          y="160"
          width="180"
          height="180"
          preserveAspectRatio="xMidYMid meet"
        />
      </svg>
    </div>
  );
}
