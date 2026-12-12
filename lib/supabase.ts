import { createClient } from "@supabase/supabase-js";
import type {
  CategoryDetails,
  ReminderCategory,
  ReminderPriority,
  ReminderRepeat,
} from "./task-types";

export function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error("Supabase URL and service role key must be configured.");
  }

  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export type Reminder = {
  id: string;
  title: string;
  notes: string | null;
  remind_at: string;
  is_done: boolean;
  created_at: string;
  category: ReminderCategory;
  category_details: CategoryDetails;
  priority: ReminderPriority;
  repeat_frequency: ReminderRepeat;
  telegram_delivery?: TelegramDelivery | null;
};

export type TelegramDelivery = {
  status: "scheduled" | "processing" | "sent" | "failed";
  sent_at: string | null;
  response: "completed" | "missed" | null;
  responded_at: string | null;
};
