create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  notes text check (notes is null or char_length(notes) <= 1000),
  remind_at timestamptz not null,
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.reminders enable row level security;

-- This app accesses the table only from its server using the service-role key.
grant select, insert, update, delete on table public.reminders to service_role;
