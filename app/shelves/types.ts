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
  image_url?: string;
  status: PlaceStatus;
  timezone: string;
  visited_at: string | null;
  notes: string;
  created_at?: string;
  updated_at?: string;
};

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
