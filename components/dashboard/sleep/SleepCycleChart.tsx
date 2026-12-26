import {
  getTotalSleepDurationMinutes,
  type SleepRecord,
} from "@/lib/sleep";
import type { SleepCyclePoint } from "./types";
import styles from "./Sleep.module.css";

type SleepCycleChartProps = {
  daysInMonth: number;
  monthRecords: SleepRecord[];
  selectedDate: string;
};

export default function SleepCycleChart({
  daysInMonth,
  monthRecords,
  selectedDate,
}: SleepCycleChartProps) {
  const cyclePoints = monthRecords
    .map((record): SleepCyclePoint => {
      const day = Number(record.record_date.slice(-2));
      const duration = getTotalSleepDurationMinutes(
        record.sleep_start,
        record.wake_time,
        record.extra_sleep_minutes,
      );
      const angle = ((day - 1) / daysInMonth) * Math.PI * 2 - Math.PI / 2;
      const radius =
        72 + Math.min(Math.max((duration - 240) / 480, 0), 1) * 112;
      return {
        x: 250 + Math.cos(angle) * radius,
        y: 250 + Math.sin(angle) * radius,
        day,
        duration,
        record,
      };
    })
    .sort((a, b) => a.day - b.day);

  return (
    <div className={styles.cycleChart}>
      <svg
        viewBox="0 0 500 500"
        role="img"
        aria-label="Monthly sleep cycle chart"
      >
        {[78, 111, 144, 177].map((radius) => (
          <circle
            key={radius}
            cx="250"
            cy="250"
            r={radius}
            fill="none"
            stroke="var(--sleep-chart-grid)"
            strokeWidth="1"
          />
        ))}
        {Array.from({ length: daysInMonth }).map((_, index) => {
          const angle = (index / daysInMonth) * Math.PI * 2 - Math.PI / 2;
          return (
            <g key={index}>
              <line
                x1={250 + Math.cos(angle) * 45}
                y1={250 + Math.sin(angle) * 45}
                x2={250 + Math.cos(angle) * 177}
                y2={250 + Math.sin(angle) * 177}
                stroke="var(--sleep-chart-spoke)"
              />
              <text
                x={250 + Math.cos(angle) * 198}
                y={250 + Math.sin(angle) * 198}
                fill="var(--sleep-chart-label)"
                fontSize="9"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {index + 1}
              </text>
            </g>
          );
        })}
        {cyclePoints.length > 1 && (
          <polyline
            points={cyclePoints.map((point) => `${point.x},${point.y}`).join(" ")}
            fill="none"
            stroke="var(--sleep-accent)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {cyclePoints.map((point) => (
          <g key={point.record.id}>
            <circle
              cx={point.x}
              cy={point.y}
              r={point.record.record_date === selectedDate ? "7" : "5"}
              fill={
                point.record.sleep_quality >= 4
                  ? "var(--sleep-chart-good)"
                  : "var(--sleep-chart-average)"
              }
              stroke={
                point.record.record_date === selectedDate
                  ? "var(--sleep-chart-selected)"
                  : "var(--card)"
              }
              strokeWidth="2"
            />
          </g>
        ))}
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
