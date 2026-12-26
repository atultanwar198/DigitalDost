export const dashboardSections = [
  "dashboard",
  "tasks",
  "daily",
  "up-next",
  "insights",
  "sleep",
  "weather",
  "telegram",
  "info",
] as const;

export type DashboardSection = (typeof dashboardSections)[number];

export function isDashboardSection(value: string): value is DashboardSection {
  return dashboardSections.some((section) => section === value);
}
