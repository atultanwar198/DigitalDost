create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  notes text check (notes is null or char_length(notes) <= 1000),
  remind_at timestamptz not null,
  is_done boolean not null default false,
  created_at timestamptz not null default now(),
  category text not null default 'personal'
    constraint reminders_category_check
    check (category in ('college', 'office', 'personal', 'health')),
  category_details jsonb not null default '{}'::jsonb
    constraint reminders_category_details_check
    check (jsonb_typeof(category_details) = 'object'),
  priority text not null default 'medium'
    constraint reminders_priority_check
    check (priority in ('low', 'medium', 'high')),
  repeat_frequency text not null default 'never'
    constraint reminders_repeat_frequency_check
    check (repeat_frequency in ('never', 'daily', 'weekly', 'monthly')),
  series_id uuid not null default gen_random_uuid(),
  occurrence_number integer not null default 1
    constraint reminders_occurrence_number_check
    check (occurrence_number > 0),
  constraint reminders_series_occurrence_unique
    unique (series_id, occurrence_number)
);

alter table public.reminders
  add column if not exists category text not null default 'personal',
  add column if not exists category_details jsonb not null default '{}'::jsonb,
  add column if not exists priority text not null default 'medium',
  add column if not exists repeat_frequency text not null default 'never',
  add column if not exists series_id uuid default gen_random_uuid(),
  add column if not exists occurrence_number integer not null default 1;

update public.reminders
set series_id = gen_random_uuid()
where series_id is null;

alter table public.reminders
  alter column series_id set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'reminders_category_check'
      and conrelid = 'public.reminders'::regclass
  ) then
    alter table public.reminders
      add constraint reminders_category_check
      check (category in ('college', 'office', 'personal', 'health'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'reminders_category_details_check'
      and conrelid = 'public.reminders'::regclass
  ) then
    alter table public.reminders
      add constraint reminders_category_details_check
      check (jsonb_typeof(category_details) = 'object');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'reminders_priority_check'
      and conrelid = 'public.reminders'::regclass
  ) then
    alter table public.reminders
      add constraint reminders_priority_check
      check (priority in ('low', 'medium', 'high'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'reminders_repeat_frequency_check'
      and conrelid = 'public.reminders'::regclass
  ) then
    alter table public.reminders
      add constraint reminders_repeat_frequency_check
      check (repeat_frequency in ('never', 'daily', 'weekly', 'monthly'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'reminders_occurrence_number_check'
      and conrelid = 'public.reminders'::regclass
  ) then
    alter table public.reminders
      add constraint reminders_occurrence_number_check
      check (occurrence_number > 0);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'reminders_series_occurrence_unique'
      and conrelid = 'public.reminders'::regclass
  ) then
    alter table public.reminders
      add constraint reminders_series_occurrence_unique
      unique (series_id, occurrence_number);
  end if;
end
$$;

alter table public.reminders enable row level security;

-- The app accesses reminders only from its server using the service-role key.
grant select, insert, update, delete on table public.reminders to service_role;

create or replace function public.ensure_next_reminder(p_id uuid)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_row public.reminders%rowtype;
  next_row public.reminders%rowtype;
  next_due_at timestamptz;
begin
  select reminder.*
  into current_row
  from public.reminders as reminder
  where reminder.id = p_id
  for update;

  if not found or current_row.repeat_frequency = 'never' then
    return null;
  end if;

  select reminder.*
  into next_row
  from public.reminders as reminder
  where reminder.series_id = current_row.series_id
    and reminder.occurrence_number = current_row.occurrence_number + 1;

  if found then
    return to_jsonb(next_row);
  end if;

  next_due_at := current_row.remind_at;
  loop
    next_due_at := next_due_at + case current_row.repeat_frequency
      when 'daily' then interval '1 day'
      when 'weekly' then interval '1 week'
      when 'monthly' then interval '1 month'
    end;
    exit when next_due_at > now();
  end loop;

  insert into public.reminders (
    title,
    notes,
    remind_at,
    category,
    category_details,
    priority,
    repeat_frequency,
    series_id,
    occurrence_number
  )
  values (
    current_row.title,
    current_row.notes,
    next_due_at,
    current_row.category,
    current_row.category_details,
    current_row.priority,
    current_row.repeat_frequency,
    current_row.series_id,
    current_row.occurrence_number + 1
  )
  on conflict (series_id, occurrence_number) do nothing
  returning * into next_row;

  if not found then
    select reminder.*
    into next_row
    from public.reminders as reminder
    where reminder.series_id = current_row.series_id
      and reminder.occurrence_number = current_row.occurrence_number + 1;
  end if;

  return to_jsonb(next_row);
end;
$$;

revoke all on function public.ensure_next_reminder(uuid)
  from public, anon, authenticated;
grant execute on function public.ensure_next_reminder(uuid)
  to service_role;

create or replace function public.complete_reminder(
  p_id uuid,
  p_is_done boolean
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_row public.reminders%rowtype;
  next_row jsonb;
begin
  select reminder.*
  into current_row
  from public.reminders as reminder
  where reminder.id = p_id
  for update;

  if not found then
    return null;
  end if;

  update public.reminders as reminder
  set is_done = p_is_done
  where reminder.id = p_id
  returning reminder.* into current_row;

  if p_is_done and current_row.repeat_frequency <> 'never' then
    next_row := public.ensure_next_reminder(p_id);
  end if;

  return jsonb_build_object(
    'reminder', to_jsonb(current_row),
    'nextReminder', next_row
  );
end;
$$;

revoke all on function public.complete_reminder(uuid, boolean)
  from public, anon, authenticated;
grant execute on function public.complete_reminder(uuid, boolean)
  to service_role;

create table if not exists public.telegram_connections (
  id uuid primary key default gen_random_uuid(),
  chat_id text,
  chat_type text,
  telegram_username text,
  enabled boolean not null default false,
  connection_token text,
  connection_expires_at timestamptz,
  connected_at timestamptz,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint telegram_connections_chat_id_unique unique (chat_id),
  constraint telegram_connections_token_unique unique (connection_token)
);

create table if not exists public.telegram_deliveries (
  id uuid primary key default gen_random_uuid(),
  reminder_id uuid not null references public.reminders(id) on delete cascade,
  chat_id text not null,
  status text not null default 'scheduled'
    constraint telegram_deliveries_status_check
    check (status in ('scheduled', 'processing', 'sent', 'failed')),
  telegram_message_id text,
  attempt_count integer not null default 0
    constraint telegram_deliveries_attempt_count_check
    check (attempt_count >= 0),
  last_error text,
  sent_at timestamptz,
  response text,
  responded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint telegram_deliveries_reminder_unique unique (reminder_id)
);

alter table public.telegram_deliveries
  add column if not exists response text,
  add column if not exists responded_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'telegram_deliveries_response_check'
      and conrelid = 'public.telegram_deliveries'::regclass
  ) then
    alter table public.telegram_deliveries
      add constraint telegram_deliveries_response_check
      check (response is null or response in ('completed', 'missed'));
  end if;
end
$$;

alter table public.telegram_connections enable row level security;
alter table public.telegram_deliveries enable row level security;

grant select, insert, update, delete on table public.telegram_connections to service_role;
grant select, insert, update, delete on table public.telegram_deliveries to service_role;

create or replace function public.respond_to_telegram_reminder(
  p_delivery_id uuid,
  p_chat_id text,
  p_response text
)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_delivery public.telegram_deliveries%rowtype;
begin
  select delivery.*
  into current_delivery
  from public.telegram_deliveries as delivery
  where delivery.id = p_delivery_id
    and delivery.chat_id = p_chat_id
  for update;

  if not found then
    return null;
  end if;

  if current_delivery.response is not null then
    return current_delivery.response;
  end if;

  if current_delivery.status <> 'sent'
    or p_response is null
    or p_response not in ('completed', 'missed')
  then
    return null;
  end if;

  if p_response = 'completed'
    and public.complete_reminder(current_delivery.reminder_id, true) is null
  then
    return null;
  end if;

  update public.telegram_deliveries as delivery
  set response = p_response,
      responded_at = now(),
      updated_at = now()
  where delivery.id = current_delivery.id;

  return p_response;
end;
$$;

revoke all on function public.respond_to_telegram_reminder(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.respond_to_telegram_reminder(uuid, text, text)
  to service_role;

create table if not exists public.important_info (
  id uuid primary key default gen_random_uuid(),
  title text not null
    constraint important_info_title_check
    check (char_length(title) between 1 and 100),
  category text not null
    constraint important_info_category_check
    check (category in ('note', 'date', 'reference', 'other')),
  details text not null default ''
    constraint important_info_details_check
    check (char_length(details) <= 2000),
  important_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint important_info_date_required
    check (category <> 'date' or important_date is not null)
);

alter table public.important_info enable row level security;
revoke all on table public.important_info from public, anon, authenticated;
grant select, insert, update, delete on table public.important_info to service_role;

create table if not exists public.sleep_records (
  id uuid primary key default gen_random_uuid(),
  record_date date not null
    constraint sleep_records_record_date_unique unique,
  sleep_start time without time zone not null,
  wake_time time without time zone not null,
  extra_sleep_minutes integer not null default 0
    constraint sleep_records_extra_sleep_minutes_check
    check (extra_sleep_minutes between 0 and 1440),
  sleep_quality smallint not null default 3
    constraint sleep_records_quality_check
    check (sleep_quality between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sleep_records_times_differ
    check (sleep_start <> wake_time)
);

alter table public.sleep_records
  add column if not exists extra_sleep_minutes integer not null default 0;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'sleep_records_extra_sleep_minutes_check'
      and conrelid = 'public.sleep_records'::regclass
  ) then
    alter table public.sleep_records
      add constraint sleep_records_extra_sleep_minutes_check
      check (extra_sleep_minutes between 0 and 1440);
  end if;
end
$$;

alter table public.sleep_records enable row level security;
revoke all on table public.sleep_records from public, anon, authenticated;
grant select, insert, update, delete on table public.sleep_records to service_role;
