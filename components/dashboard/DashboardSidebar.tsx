import Link from "next/link";
import {
  Bell,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Check,
  CheckSquare,
  ChevronRight,
  Grid2X2,
  Settings,
} from "lucide-react";
import styles from "./DashboardSidebar.module.css";

type DashboardSidebarProps = {
  pendingCount: number;
  onSignOut: () => void;
};

const navigation = [
  {
    label: "Dashboard",
    number: "01",
    href: "#dashboard",
    icon: Grid2X2,
    active: true,
  },
  { label: "My Tasks", number: "02", href: "#tasks", icon: CheckSquare },
  { label: "Calendar", number: "03", href: "#up-next", icon: CalendarDays },
  { label: "Reminders", number: "04", href: "#tasks", icon: Bell },
  {
    label: "Insights",
    number: "05",
    href: "#progress",
    icon: ChartNoAxesColumnIncreasing,
  },
];

export default function DashboardSidebar({
  pendingCount,
  onSignOut,
}: DashboardSidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <Link
        aria-label="DigitalDost dashboard"
        className={styles.brand}
        href="#dashboard"
      >
        <span className={styles.logo}>D</span>
        <span className={styles.brandText}>
          <strong>DIGITAL DOST</strong>
          <small>PERSONAL OS</small>
        </span>
      </Link>

      <div className={styles.system}>
        <span className={styles.onlineDot} />
        <span>SYSTEM ONLINE</span>
        <span className={styles.systemCount}>
          {String(pendingCount).padStart(2, "0")}
        </span>
      </div>

      <p className={styles.sectionLabel}>MY SPACE</p>
      <nav aria-label="Main navigation" className={styles.navigation}>
        {navigation.map(({ label, number, href, icon: Icon, active }) => (
          <Link
            aria-current={active ? "page" : undefined}
            className={`${styles.navLink} ${active ? styles.active : ""}`}
            href={href}
            key={label}
          >
            <span className={styles.navNumber}>{number}</span>
            <Icon aria-hidden="true" className={styles.navIcon} size={21} />
            <span className={styles.navLabel}>{label}</span>
            {label === "Reminders" && pendingCount > 0 && (
              <span className={styles.count}>{pendingCount}</span>
            )}
            {active && <ChevronRight className={styles.arrow} size={18} />}
          </Link>
        ))}
      </nav>

      <div className={styles.lower}>
        <a className={styles.navLink} href="#settings">
          <span className={styles.navNumber}>06</span>
          <Settings aria-hidden="true" className={styles.navIcon} size={21} />
          <span className={styles.navLabel}>Settings</span>
        </a>

        <button
          className={styles.workspace}
          id="settings"
          onClick={onSignOut}
          type="button"
        >
          <span className={styles.avatar}>ME</span>
          <span className={styles.workspaceText}>
            <strong>My workspace</strong>
            <small>Personal dashboard · Sign out</small>
          </span>
          <span aria-hidden="true" className={styles.workspaceDots}>
            •••
          </span>
        </button>
      </div>
    </aside>
  );
}
