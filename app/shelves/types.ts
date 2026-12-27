export type ShelfBook = {
  id: string;
  title: string;
  pages: number;
  started_at: string;
  info: string;
  spine_color: string;
  created_at?: string;
  updated_at?: string;
};

export type AnimeKind = "anime" | "manga";

export type AnimeStatus =
  | "watching"
  | "completed"
  | "plan_to_watch"
  | "on_hold"
  | "dropped";

export type ShelfAnime = {
  id: string;
  title: string;
  kind: AnimeKind;
  episodes: number | null;
  season: number | null;
  status: AnimeStatus;
  notes: string;
  spine_color: string;
  accent_color: string;
  created_at?: string;
  updated_at?: string;
};

export type MovieStatus = "watched" | "watching" | "watchlist";

export type ShelfMovie = {
  id: string;
  title: string;
  runtime_or_ep: string;
  release_year: number | null;
  status: MovieStatus;
  notes: string;
  spine_color: string;
  accent_color: string;
  created_at?: string;
  updated_at?: string;
};

export type PlaceStatus = "visited" | "bucket_list";

export type ShelfPlace = {
  id: string;
  name: string;
  country: string;
  image_url: string;
  status: PlaceStatus;
  timezone: string;
  visited_at: string | null;
  notes: string;
  created_at?: string;
  updated_at?: string;
};

export const SHELVES_IMAGE_BASE = "/images/shelves";

export const BOOK_SPINE_PALETTE = [
  "#3e5f58", // deep sage
  "#8c4738", // terracotta brick
  "#4c5c75", // slate denim
  "#6e503d", // walnut leather
  "#a97b3b", // ochre mustard
  "#5a485e", // dusty plum
  "#7b8f6d", // olive moss
  "#b86c52", // coral clay
  "#2f4d5e", // midnight teal
  "#9a6845", // cognac
];

export const MANGA_ACCENT_PALETTE = [
  "#c94c38", // crimson
  "#356f9e", // cobalt
  "#2e856e", // jade
  "#d48a29", // amber
  "#88498f", // violet
  "#c75b7a", // rose
  "#4c6473", // steel
];

export const MOVIE_SPINE_PALETTE = [
  { spine: "#243449", accent: "#e0ad48" },
  { spine: "#3d2931", accent: "#e07b5d" },
  { spine: "#253e3a", accent: "#8bc2ab" },
  { spine: "#353348", accent: "#c5a3e0" },
  { spine: "#4a382b", accent: "#e6b873" },
  { spine: "#1f2a38", accent: "#6aa8d6" },
];

export const ANIME_STATUS_LABELS: Record<AnimeStatus, string> = {
  watching: "Watching / Reading",
  completed: "Completed",
  plan_to_watch: "Plan to Watch",
  on_hold: "On Hold",
  dropped: "Dropped",
};

export const ANIME_STATUS_COLORS: Record<AnimeStatus, string> = {
  watching: "#2e8b57",
  completed: "#3b6ea5",
  plan_to_watch: "#c98a2b",
  on_hold: "#8b6d9c",
  dropped: "#b84b4b",
};

export const MOVIE_STATUS_LABELS: Record<MovieStatus, string> = {
  watched: "Watched",
  watching: "Watching",
  watchlist: "Watchlist",
};

export const MOVIE_STATUS_COLORS: Record<MovieStatus, string> = {
  watched: "#3b6ea5",
  watching: "#2e8b57",
  watchlist: "#c98a2b",
};

export const PLACE_STATUS_LABELS: Record<PlaceStatus, string> = {
  visited: "Visited",
  bucket_list: "Bucket List",
};

export const COMMON_TIMEZONES = [
  { value: "Asia/Kolkata", label: "India (IST · UTC+5:30)" },
  { value: "Asia/Tokyo", label: "Japan (JST · UTC+9)" },
  { value: "Europe/Rome", label: "Italy (CET/CEST)" },
  { value: "Europe/Paris", label: "France (CET/CEST)" },
  { value: "Europe/London", label: "UK (GMT/BST)" },
  { value: "Europe/Athens", label: "Greece (EET/EEST)" },
  { value: "Europe/Zurich", label: "Switzerland (CET/CEST)" },
  { value: "America/New_York", label: "New York (EST/EDT)" },
  { value: "America/Los_Angeles", label: "Los Angeles (PST/PDT)" },
  { value: "Asia/Seoul", label: "South Korea (KST · UTC+9)" },
  { value: "Asia/Singapore", label: "Singapore (SGT · UTC+8)" },
  { value: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
];

export const ANIME_SHOWCASE_POSTERS = [
  {
    id: "anime-frame-1",
    title: "Jujutsu Kaisen",
    src: `${SHELVES_IMAGE_BASE}/anime-frame-1.jpg`,
    slot: "right" as const,
  },
  {
    id: "anime-frame-2",
    title: "Demon Slayer",
    src: `${SHELVES_IMAGE_BASE}/anime-frame-2.jpg`,
    slot: "right" as const,
  },
];

export const MOVIE_SHOWCASE_POSTERS = [
  {
    id: "movie-frame-1",
    title: "Spirited Away",
    src: `${SHELVES_IMAGE_BASE}/movie-frame-1.jpg`,
    slot: "right" as const,
  },
  {
    id: "movie-frame-2",
    title: "La La Land",
    src: `${SHELVES_IMAGE_BASE}/movie-frame-2.jpg`,
    slot: "right" as const,
  },
];

export const DEFAULT_PLACES: ShelfPlace[] = [
  {
    id: "seed-kyoto",
    name: "Kyoto",
    country: "Japan",
    image_url: `${SHELVES_IMAGE_BASE}/place-kyoto.jpg`,
    status: "bucket_list",
    timezone: "Asia/Tokyo",
    visited_at: null,
    notes: "Walk through the vermilion torii gates of Fushimi Inari Taisha at dawn.",
  },
  {
    id: "seed-lake-como",
    name: "Lake Como",
    country: "Italy",
    image_url: `${SHELVES_IMAGE_BASE}/place-lake-como.jpg`,
    status: "bucket_list",
    timezone: "Europe/Rome",
    visited_at: null,
    notes: "Lakeside cypress gardens and views from Vezio overlooking Bellagio.",
  },
  {
    id: "seed-edinburgh",
    name: "Edinburgh",
    country: "Scotland",
    image_url: `${SHELVES_IMAGE_BASE}/place-edinburgh.jpg`,
    status: "bucket_list",
    timezone: "Europe/London",
    visited_at: null,
    notes: "Historic hilltop castle above Princes Street Gardens.",
  },
  {
    id: "seed-paris",
    name: "Paris",
    country: "France",
    image_url: `${SHELVES_IMAGE_BASE}/place-paris.jpg`,
    status: "bucket_list",
    timezone: "Europe/Paris",
    visited_at: null,
    notes: "Golden hour picnic on Champ de Mars facing the Eiffel Tower.",
  },
  {
    id: "seed-shirakawa",
    name: "Shirakawa-go",
    country: "Japan",
    image_url: `${SHELVES_IMAGE_BASE}/place-shirakawa.jpg`,
    status: "bucket_list",
    timezone: "Asia/Tokyo",
    visited_at: null,
    notes: "Traditional thatched gassho-zukuri houses tucked in the mountains.",
  },
  {
    id: "seed-amalfi",
    name: "Amalfi Coast",
    country: "Italy",
    image_url: `${SHELVES_IMAGE_BASE}/place-amalfi.jpg`,
    status: "bucket_list",
    timezone: "Europe/Rome",
    visited_at: null,
    notes: "Pastel cliffside villages above the Tyrrhenian Sea.",
  },
  {
    id: "seed-santorini",
    name: "Santorini",
    country: "Greece",
    image_url: `${SHELVES_IMAGE_BASE}/place-santorini.jpg`,
    status: "bucket_list",
    timezone: "Europe/Athens",
    visited_at: null,
    notes: "Iconic cobalt blue domes overlooking the Aegean caldera.",
  },
  {
    id: "seed-ladakh",
    name: "Pangong Tso",
    country: "Ladakh, India",
    image_url: `${SHELVES_IMAGE_BASE}/place-ladakh.jpg`,
    status: "visited",
    timezone: "Asia/Kolkata",
    visited_at: "2025-07-14",
    notes: "Shimmering high-altitude blue lake framed by Himalayan ridges.",
  },
];

export function formatReadableDate(dateStr?: string | null) {
  if (!dateStr) return "Not set";
  const parsed = new Date(`${dateStr.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function pickFromPalette(palette: string[], seed: number) {
  return palette[Math.abs(seed) % palette.length];
}
