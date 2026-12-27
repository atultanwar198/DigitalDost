-- =============================================================================

-- =============================================================================

create or replace function public.shelf_set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. Books & Literature
-- -----------------------------------------------------------------------------
create table if not exists public.shelf_books (
  id uuid primary key default gen_random_uuid(),
  title text not null
    constraint shelf_books_title_check
    check (char_length(title) between 1 and 140),
  pages integer not null
    constraint shelf_books_pages_check
    check (pages between 1 and 20000),
  started_at date not null default current_date,
  info text not null default ''
    constraint shelf_books_info_check
    check (char_length(info) <= 2000),
  spine_color text not null default '#48665a',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_shelf_books_updated_at on public.shelf_books;
create trigger trg_shelf_books_updated_at
  before update on public.shelf_books
  for each row execute function public.shelf_set_updated_at();

alter table public.shelf_books enable row level security;
revoke all on table public.shelf_books from public, anon, authenticated;
grant select, insert, update, delete on table public.shelf_books to service_role;

-- -----------------------------------------------------------------------------
-- 2. Anime & Manga
-- -----------------------------------------------------------------------------
create table if not exists public.shelf_anime (
  id uuid primary key default gen_random_uuid(),
  title text not null
    constraint shelf_anime_title_check
    check (char_length(title) between 1 and 140),
  kind text not null default 'anime'
    constraint shelf_anime_kind_check
    check (kind in ('anime', 'manga')),
  episodes integer
    constraint shelf_anime_episodes_check
    check (episodes is null or episodes between 0 and 50000),
  season integer
    constraint shelf_anime_season_check
    check (season is null or season between 0 and 500),
  status text not null default 'watching'
    constraint shelf_anime_status_check
    check (status in ('watching', 'completed', 'plan_to_watch', 'on_hold', 'dropped')),
  notes text not null default ''
    constraint shelf_anime_notes_check
    check (char_length(notes) <= 2000),
  spine_color text not null default '#f3ede1',
  accent_color text not null default '#c94c38',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_shelf_anime_updated_at on public.shelf_anime;
create trigger trg_shelf_anime_updated_at
  before update on public.shelf_anime
  for each row execute function public.shelf_set_updated_at();

alter table public.shelf_anime enable row level security;
revoke all on table public.shelf_anime from public, anon, authenticated;
grant select, insert, update, delete on table public.shelf_anime to service_role;

-- -----------------------------------------------------------------------------
-- 3. Movies & Cinema
-- -----------------------------------------------------------------------------
create table if not exists public.shelf_movies (
  id uuid primary key default gen_random_uuid(),
  title text not null
    constraint shelf_movies_title_check
    check (char_length(title) between 1 and 140),
  runtime_or_ep text not null default ''
    constraint shelf_movies_runtime_check
    check (char_length(runtime_or_ep) <= 60),
  release_year integer
    constraint shelf_movies_year_check
    check (release_year is null or release_year between 1888 and 2100),
  status text not null default 'watched'
    constraint shelf_movies_status_check
    check (status in ('watched', 'watching', 'watchlist')),
  notes text not null default ''
    constraint shelf_movies_notes_check
    check (char_length(notes) <= 2000),
  spine_color text not null default '#2c3d55',
  accent_color text not null default '#d9a441',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_shelf_movies_updated_at on public.shelf_movies;
create trigger trg_shelf_movies_updated_at
  before update on public.shelf_movies
  for each row execute function public.shelf_set_updated_at();

alter table public.shelf_movies enable row level security;
revoke all on table public.shelf_movies from public, anon, authenticated;
grant select, insert, update, delete on table public.shelf_movies to service_role;

-- -----------------------------------------------------------------------------
-- 4. Places & Wanderlust
-- -----------------------------------------------------------------------------
create table if not exists public.shelf_places (
  id uuid primary key default gen_random_uuid(),
  name text not null
    constraint shelf_places_name_check
    check (char_length(name) between 1 and 120),
  country text not null default ''
    constraint shelf_places_country_check
    check (char_length(country) <= 100),
  image_url text not null
    constraint shelf_places_image_url_check
    check (char_length(image_url) between 1 and 1000),
  status text not null default 'visited'
    constraint shelf_places_status_check
    check (status in ('visited', 'bucket_list')),
  timezone text not null default 'Asia/Kolkata'
    constraint shelf_places_timezone_check
    check (char_length(timezone) between 1 and 80),
  visited_at date,
  notes text not null default ''
    constraint shelf_places_notes_check
    check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_shelf_places_updated_at on public.shelf_places;
create trigger trg_shelf_places_updated_at
  before update on public.shelf_places
  for each row execute function public.shelf_set_updated_at();

alter table public.shelf_places enable row level security;
revoke all on table public.shelf_places from public, anon, authenticated;
grant select, insert, update, delete on table public.shelf_places to service_role;

-- -----------------------------------------------------------------------------
-- Optional starter places matching the hanging Polaroid shelf
-- (Run only if you want initial sample cards inside Supabase.)
-- -----------------------------------------------------------------------------
insert into public.shelf_places (name, country, image_url, status, timezone, notes)
select * from (values
  ('Kyoto', 'Japan', '/images/shelves/place-kyoto.jpg', 'bucket_list', 'Asia/Tokyo', 'Walk through the vermilion torii gates of Fushimi Inari Taisha at dawn.'),
  ('Lake Como', 'Italy', '/images/shelves/place-lake-como.jpg', 'bucket_list', 'Europe/Rome', 'Lakeside cypress gardens and castle views from Vezio overlooking Bellagio.'),
  ('Edinburgh', 'Scotland', '/images/shelves/place-edinburgh.jpg', 'bucket_list', 'Europe/London', 'Historic hilltop castle rising above Princes Street Gardens.'),
  ('Paris', 'France', '/images/shelves/place-paris.jpg', 'bucket_list', 'Europe/Paris', 'Golden hour picnic by Champ de Mars facing the Eiffel Tower.'),
  ('Shirakawa-go', 'Japan', '/images/shelves/place-shirakawa.jpg', 'bucket_list', 'Asia/Tokyo', 'Traditional gassho-zukuri thatched farmhouses nestled in Gifu mountains.'),
  ('Amalfi Coast', 'Italy', '/images/shelves/place-amalfi.jpg', 'bucket_list', 'Europe/Rome', 'Pastel cliffside homes in Positano above the sparkling Tyrrhenian Sea.'),
  ('Santorini', 'Greece', '/images/shelves/place-santorini.jpg', 'bucket_list', 'Europe/Athens', 'Iconic cobalt domes perched over the Aegean caldera.'),
  ('Pangong Tso', 'Ladakh, India', '/images/shelves/place-ladakh.jpg', 'visited', 'Asia/Kolkata', 'High-altitude shimmering blue lake framed by Himalayan ridges.')
) as seed(name, country, image_url, status, timezone, notes)
where not exists (select 1 from public.shelf_places);
