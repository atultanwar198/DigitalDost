"use client";

import Link from "next/link";
import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  CheckSquare,
  ChevronRight,
  Grid2X2,
  LogOut,
  Plus,
  Settings,
} from "lucide-react";
import type { DashboardSection } from "@/lib/dashboard-sections";
import styles from "./DashboardSidebar.module.css";

type DashboardSidebarProps = {
  missedCount: number;
  pendingCount: number;
  onAddTask: () => void;
  onSignOut: () => void;
  section: DashboardSection;
};

const navigation = [
  { label: "Overview", section: "dashboard", icon: Grid2X2 },
  { label: "My tasks", section: "tasks", icon: CheckSquare },
  { label: "Up next", section: "up-next", icon: CalendarDays },
  {
    label: "Insights",
    section: "insights",
    icon: ChartNoAxesColumnIncreasing,
  },
  { label: "Telegram", section: "telegram", icon: Settings },
];

export default function DashboardSidebar({
  missedCount,
  pendingCount,
  onAddTask,
  onSignOut,
  section,
}: DashboardSidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <Link
          aria-label="DigitalDost overview"
          className={styles.brand}
          href="/dashboard"
        >
          <span className={styles.logo}>D</span>
          <span className={styles.brandText}>
            <strong>DIGITAL DOST</strong>
            <small>PERSONAL SPACE</small>
          </span>
        </Link>
        <button
          aria-label="Add a task"
          className={styles.quickAdd}
          onClick={onAddTask}
          type="button"
        >
          <Plus aria-hidden="true" size={17} />
          <span>Add task</span>
        </button>
      </div>

      <div aria-label={`${pendingCount} open tasks`} className={styles.status}>
        <span className={styles.statusDot} />
        <span className={styles.statusLabel}>OPEN TASKS</span>
        <strong>{String(pendingCount).padStart(2, "0")}</strong>
      </div>

      <p className={styles.sectionLabel}>YOUR SPACE</p>
      <nav aria-label="Dashboard sections" className={styles.navigation}>
        {navigation.map(({ label, section: targetSection, icon: Icon }) => {
          const active = section === targetSection;
          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={`${styles.navLink} ${active ? styles.active : ""}`}
              href={`/${targetSection}`}
              key={label}
            >
              <Icon
                aria-hidden="true"
                className={styles.navIcon}
                size={19}
              />
              <span className={styles.navLabel}>{label}</span>
              {label === "My tasks" && pendingCount > 0 && (
                <span className={styles.count}>{pendingCount}</span>
              )}
              {active && (
                <ChevronRight
                  aria-hidden="true"
                  className={styles.arrow}
                  size={17}
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className={styles.lower}>
        <div className={styles.summary}>
          <span className={styles.summaryLabel}>YOUR DAY</span>
          <div className={styles.summaryRow}>
            <span>Tasks to focus on</span>
            <strong>{pendingCount}</strong>
          </div>
          <div className={styles.summaryRow}>
            <span>Missed responses</span>
            <strong className={missedCount ? styles.missedCount : ""}>
              {missedCount}
            </strong>
          </div>
        </div>
        <button
          aria-label="Sign out of DigitalDost"
          className={styles.workspace}
          onClick={onSignOut}
          type="button"
        >
          <span aria-hidden="true" className={styles.avatar}>
            ME
          </span>
          <span className={styles.workspaceText}>
            <strong>My workspace</strong>
            <small>Sign out</small>
          </span>
          <LogOut aria-hidden="true" className={styles.signOutIcon} size={17} />
        </button>
      </div>
    </aside>
  );
}
