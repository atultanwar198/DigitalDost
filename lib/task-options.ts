import type {
  CategoryDetailKey,
  CategoryDetails,
  ReminderCategory,
  ReminderPriority,
  ReminderRepeat,
} from "./task-types";

type CategoryField = {
  key: CategoryDetailKey;
  label: string;
  placeholder: string;
};

export const TASK_CATEGORIES = {
  college: {
    label: "College",
    fields: [
      { key: "subject", label: "Subject / course", placeholder: "e.g. Biology" },
      { key: "instructor", label: "Instructor", placeholder: "e.g. Dr. Patel" },
    ],
  },
  office: {
    label: "Office",
    fields: [
      { key: "project", label: "Project", placeholder: "e.g. Website redesign" },
      { key: "contact", label: "Team / contact", placeholder: "e.g. Design team" },
    ],
  },
  personal: {
    label: "Personal",
    fields: [
      { key: "location", label: "Place", placeholder: "e.g. Grocery store" },
      { key: "people", label: "People", placeholder: "e.g. Alex and Sam" },
    ],
  },
  health: {
    label: "Health",
    fields: [
      { key: "provider", label: "Doctor / provider", placeholder: "e.g. Dr. Lee" },
      {
        key: "appointmentType",
        label: "Appointment type",
        placeholder: "e.g. Annual checkup",
      },
    ],
  },
} as const satisfies Record<
  ReminderCategory,
  { label: string; fields: readonly CategoryField[] }
>;

export const PRIORITIES: readonly ReminderPriority[] = [
  "low",
  "medium",
  "high",
];

export const REPEAT_FREQUENCIES: readonly ReminderRepeat[] = [
  "never",
  "daily",
  "weekly",
  "monthly",
];

export function isReminderCategory(
  value: unknown,
): value is ReminderCategory {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(TASK_CATEGORIES, value)
  );
}

export function isReminderPriority(
  value: unknown,
): value is ReminderPriority {
  return (
    typeof value === "string" &&
    PRIORITIES.some((priority) => priority === value)
  );
}

export function isReminderRepeat(value: unknown): value is ReminderRepeat {
  return (
    typeof value === "string" &&
    REPEAT_FREQUENCIES.some((frequency) => frequency === value)
  );
}

export function parseCategoryDetails(
  category: ReminderCategory,
  value: unknown,
): CategoryDetails | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const input = value as Record<string, unknown>;
  const fields = TASK_CATEGORIES[category].fields;
  const allowedKeys = new Set(fields.map((field) => field.key));
  if (Object.keys(input).some((key) => !allowedKeys.has(key as CategoryDetailKey))) {
    return null;
  }

  const details: CategoryDetails = {};
  for (const field of fields) {
    const rawValue = input[field.key];
    if (rawValue === undefined) continue;
    if (typeof rawValue !== "string" || rawValue.length > 120) return null;
    const trimmedValue = rawValue.trim();
    if (trimmedValue) details[field.key] = trimmedValue;
  }
  return details;
}
