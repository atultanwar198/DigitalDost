export type ReminderCategory = "college" | "office" | "personal" | "health";

export type ReminderPriority = "low" | "medium" | "high";

export type ReminderRepeat = "never" | "daily" | "weekly" | "monthly";

export type CategoryDetailKey =
  | "subject"
  | "instructor"
  | "project"
  | "contact"
  | "location"
  | "people"
  | "provider"
  | "appointmentType";

export type CategoryDetails = Partial<Record<CategoryDetailKey, string>>;

export type CreateReminderInput = {
  title: string;
  notes: string;
  remindAt: string;
  category: ReminderCategory;
  categoryDetails: CategoryDetails;
  priority: ReminderPriority;
  repeatFrequency: ReminderRepeat;
};
