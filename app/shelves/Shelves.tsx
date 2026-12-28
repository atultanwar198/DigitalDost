"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { ArrowLeft, ChevronDown, Plus } from "lucide-react";
import Image from "next/image";

import BooksShelf from "./BooksShelf";
import AnimeShelf from "./AnimeShelf";
import MoviesShelf from "./MoviesShelf";
import PlacesShelf from "./PlacesShelf";
import {
  AnimeFormModal,
  BookCardModal,
  BookFormModal,
  MangaCardModal,
  MovieCardModal,
  MovieFormModal,
  PlaceFlipCardModal,
  PlaceFormModal,
} from "./ShelfModals";
import {
  BOOK_SPINE_PALETTE,
  MANGA_ACCENT_PALETTE,
  MOVIE_SPINE_PALETTE,
  pickFromPalette,
  type ShelfAnime,
  type ShelfBook,
  type ShelfMovie,
  type ShelfPlace,
} from "./types";

import styles from "./Shelves.module.css";

const API_BASE = "/api/shelves";
const STORAGE_KEYS = {
  books: "shelves_books_v1",
  anime: "shelves_anime_v1",
  movies: "shelves_movies_v1",
  places: "shelves_places_v1",
};

type CargoContainerId = "books" | "anime" | "movies" | "places" | "upcoming";

const CARGO_CONTAINERS = [
  {
    id: "books",
    label: "Books",
    description: "Books & Literature",
    code: "VOL. 01 · ISO-20",
    color: "#a34f3b",
    polygon: "152,347 229,341 514,352 514,475 229,495 152,487",
    center: { x: 372, y: 416 },
  },
  {
    id: "anime",
    label: "Anime",
    description: "Anime & Manga",
    code: "EP. ARCHIVE · AREA-02",
    color: "#dfb03d",
    polygon: "214,213 288,196 515,227 514,347 287,341 214,343",
    center: { x: 401, y: 278 },
  },
  {
    id: "movies",
    label: "Movies",
    description: "Movies & Cinema",
    code: "REEL BAY · ISO-40HC",
    color: "#2f4968",
    polygon: "515,227 750,196 826,211 825,342 750,342 515,349",
    center: { x: 632, y: 278 },
  },
  {
    id: "places",
    label: "Places",
    description: "Places & Wanderlust",
    code: "LOG. DECK · AREA-04",
    color: "#5d7055",
    polygon: "424,99 636,42 719,69 722,199 638,187 424,218",
    center: { x: 531, y: 136 },
  },
  {
    id: "upcoming",
    label: "Upcoming",
    description: "Your next deployment",
    code: "ETA · NEXT DEPLOY",
    color: "#cf652b",
    polygon: "514,352 802,341 878,348 877,484 802,495 514,475",
    center: { x: 658, y: 416 },
  },
] as const satisfies readonly {
  id: CargoContainerId;
  label: string;
  description: string;
  code: string;
  color: string;
  polygon: string;
  center: { x: number; y: number };
}[];

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function makeLocalId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function ShelvesPage() {
  const [books, setBooks] = useState<ShelfBook[]>([]);
  const [anime, setAnime] = useState<ShelfAnime[]>([]);
  const [movies, setMovies] = useState<ShelfMovie[]>([]);
  const [places, setPlaces] = useState<ShelfPlace[]>([]);

  const [storageMode, setStorageMode] = useState<"supabase" | "local">("supabase");
  const [activeContainer, setActiveContainer] = useState<CargoContainerId | null>(null);
  const [hoveredContainer, setHoveredContainer] = useState<CargoContainerId | null>(null);

  // Active opened card modals
  const [selectedBook, setSelectedBook] = useState<ShelfBook | null>(null);
  const [selectedAnime, setSelectedAnime] = useState<ShelfAnime | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<ShelfMovie | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<ShelfPlace | null>(null);

  // Add/Edit form modals
  const [bookForm, setBookForm] = useState<{ open: boolean; editing: ShelfBook | null }>({
    open: false,
    editing: null,
  });
  const [animeForm, setAnimeForm] = useState<{ open: boolean; editing: ShelfAnime | null }>({
    open: false,
    editing: null,
  });
  const [movieForm, setMovieForm] = useState<{ open: boolean; editing: ShelfMovie | null }>({
    open: false,
    editing: null,
  });
  const [placeForm, setPlaceForm] = useState<{ open: boolean; editing: ShelfPlace | null }>({
    open: false,
    editing: null,
  });

  // Load initial data from Supabase API routes; smoothly fall back to localStorage in preview mode
  useEffect(() => {
    let cancelled = false;

    async function loadAll() {
      try {
        const [bRes, aRes, mRes, pRes] = await Promise.all([
          fetch(`${API_BASE}/books`),
          fetch(`${API_BASE}/anime`),
          fetch(`${API_BASE}/movies`),
          fetch(`${API_BASE}/places`),
        ]);

        if (!bRes.ok || !aRes.ok || !mRes.ok || !pRes.ok) {
          throw new Error("API unavailable");
        }

        const [bJson, aJson, mJson, pJson] = await Promise.all([
          bRes.json(),
          aRes.json(),
          mRes.json(),
          pRes.json(),
        ]);

        if (!cancelled) {
          setBooks(bJson.items ?? []);
          setAnime(aJson.items ?? []);
          setMovies(mJson.items ?? []);
          setPlaces(pJson.items ?? []);
          setStorageMode("supabase");
        }
      } catch {
        if (!cancelled) {
          setBooks(readLocal<ShelfBook[]>(STORAGE_KEYS.books, []));
          setAnime(readLocal<ShelfAnime[]>(STORAGE_KEYS.anime, []));
          setMovies(readLocal<ShelfMovie[]>(STORAGE_KEYS.movies, []));
          setPlaces(readLocal<ShelfPlace[]>(STORAGE_KEYS.places, []));
          setStorageMode("local");
        }
      }
    }

    void loadAll();
    return () => {
      cancelled = true;
    };
  }, []);

  /* -------------------- Books CRUD -------------------- */
  async function saveBook(payload: Omit<ShelfBook, "id">) {
    const editing = bookForm.editing;
    const withColor = {
      ...payload,
      spine_color: payload.spine_color || pickFromPalette(BOOK_SPINE_PALETTE, books.length),
    };

    if (storageMode === "supabase") {
      try {
        const res = await fetch(
          editing ? `${API_BASE}/books/${editing.id}` : `${API_BASE}/books`,
          {
            method: editing ? "PATCH" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(withColor),
          },
        );
        if (!res.ok) throw new Error("Supabase request failed");
        const { item } = await res.json();
        setBooks((prev) =>
          editing ? prev.map((b) => (b.id === editing.id ? item : b)) : [...prev, item],
        );
        setSelectedBook(editing ? item : null);
        setBookForm({ open: false, editing: null });
        return;
      } catch {
        setStorageMode("local");
      }
    }

    const saved: ShelfBook = editing
      ? { ...editing, ...withColor }
      : { id: makeLocalId("book"), ...withColor };
    const next = editing
      ? books.map((b) => (b.id === editing.id ? saved : b))
      : [...books, saved];
    setBooks(next);
    writeLocal(STORAGE_KEYS.books, next);
    setSelectedBook(editing ? saved : null);
    setBookForm({ open: false, editing: null });
  }

  async function deleteBook(book: ShelfBook) {
    if (storageMode === "supabase") {
      await fetch(`${API_BASE}/books/${book.id}`, { method: "DELETE" }).catch(() => null);
    }
    const next = books.filter((b) => b.id !== book.id);
    setBooks(next);
    writeLocal(STORAGE_KEYS.books, next);
    setSelectedBook(null);
  }

  /* -------------------- Anime & Manga CRUD -------------------- */
  async function saveAnime(payload: Omit<ShelfAnime, "id">) {
    const editing = animeForm.editing;
    const enriched = {
      ...payload,
      accent_color: payload.accent_color || pickFromPalette(MANGA_ACCENT_PALETTE, anime.length),
    };

    if (storageMode === "supabase") {
      try {
        const res = await fetch(
          editing ? `${API_BASE}/anime/${editing.id}` : `${API_BASE}/anime`,
          {
            method: editing ? "PATCH" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(enriched),
          },
        );
        if (!res.ok) throw new Error("Supabase request failed");
        const { item } = await res.json();
        setAnime((prev) =>
          editing ? prev.map((a) => (a.id === editing.id ? item : a)) : [...prev, item],
        );
        setSelectedAnime(editing ? item : null);
        setAnimeForm({ open: false, editing: null });
        return;
      } catch {
        setStorageMode("local");
      }
    }

    const saved: ShelfAnime = editing
      ? { ...editing, ...enriched }
      : { id: makeLocalId("anime"), ...enriched };
    const next = editing
      ? anime.map((a) => (a.id === editing.id ? saved : a))
      : [...anime, saved];
    setAnime(next);
    writeLocal(STORAGE_KEYS.anime, next);
    setSelectedAnime(editing ? saved : null);
    setAnimeForm({ open: false, editing: null });
  }

  async function deleteAnime(item: ShelfAnime) {
    if (storageMode === "supabase") {
      await fetch(`${API_BASE}/anime/${item.id}`, { method: "DELETE" }).catch(() => null);
    }
    const next = anime.filter((a) => a.id !== item.id);
    setAnime(next);
    writeLocal(STORAGE_KEYS.anime, next);
    setSelectedAnime(null);
  }

  /* -------------------- Movies CRUD -------------------- */
  async function saveMovie(payload: Omit<ShelfMovie, "id">) {
    const editing = movieForm.editing;
    const fallbackColors = MOVIE_SPINE_PALETTE[movies.length % MOVIE_SPINE_PALETTE.length];
    const enriched = {
      ...payload,
      spine_color: payload.spine_color || fallbackColors.spine,
      accent_color: payload.accent_color || fallbackColors.accent,
    };

    if (storageMode === "supabase") {
      try {
        const res = await fetch(
          editing ? `${API_BASE}/movies/${editing.id}` : `${API_BASE}/movies`,
          {
            method: editing ? "PATCH" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(enriched),
          },
        );
        if (!res.ok) throw new Error("Supabase request failed");
        const { item } = await res.json();
        setMovies((prev) =>
          editing ? prev.map((m) => (m.id === editing.id ? item : m)) : [...prev, item],
        );
        setSelectedMovie(editing ? item : null);
        setMovieForm({ open: false, editing: null });
        return;
      } catch {
        setStorageMode("local");
      }
    }

    const saved: ShelfMovie = editing
      ? { ...editing, ...enriched }
      : { id: makeLocalId("movie"), ...enriched };
    const next = editing
      ? movies.map((m) => (m.id === editing.id ? saved : m))
      : [...movies, saved];
    setMovies(next);
    writeLocal(STORAGE_KEYS.movies, next);
    setSelectedMovie(editing ? saved : null);
    setMovieForm({ open: false, editing: null });
  }

  async function deleteMovie(item: ShelfMovie) {
    if (storageMode === "supabase") {
      await fetch(`${API_BASE}/movies/${item.id}`, { method: "DELETE" }).catch(() => null);
    }
    const next = movies.filter((m) => m.id !== item.id);
    setMovies(next);
    writeLocal(STORAGE_KEYS.movies, next);
    setSelectedMovie(null);
  }

  /* -------------------- Places CRUD -------------------- */
  async function savePlace(payload: Omit<ShelfPlace, "id">, imageFile: File | null) {
    const editing = placeForm.editing;

    if (storageMode === "supabase") {
      try {
        const formData = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          formData.append(key, value ?? "");
        });
        if (imageFile) formData.append("image", imageFile);

        const res = await fetch(
          editing ? `${API_BASE}/places/${editing.id}` : `${API_BASE}/places`,
          {
            method: editing ? "PATCH" : "POST",
            body: formData,
          },
        );
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Could not save place.");
        const { item } = result;
        setPlaces((prev) =>
          editing ? prev.map((p) => (p.id === editing.id ? item : p)) : [...prev, item],
        );
        setSelectedPlace(editing ? item : null);
        setPlaceForm({ open: false, editing: null });
        return;
      } catch (error) {
        if (imageFile) throw error;
        setStorageMode("local");
      }
    }

    if (imageFile) {
      throw new Error("Place photos need a connection to Supabase Storage to be saved.");
    }

    const saved: ShelfPlace = editing
      ? { ...editing, ...payload }
      : { id: makeLocalId("place"), ...payload };
    const next = editing
      ? places.map((p) => (p.id === editing.id ? saved : p))
      : [...places, saved];
    setPlaces(next);
    writeLocal(STORAGE_KEYS.places, next);
    setSelectedPlace(editing ? saved : null);
    setPlaceForm({ open: false, editing: null });
  }

  async function deletePlace(place: ShelfPlace) {
    if (storageMode === "supabase") {
      await fetch(`${API_BASE}/places/${place.id}`, { method: "DELETE" }).catch(() => null);
    }
    const next = places.filter((p) => p.id !== place.id);
    setPlaces(next);
    writeLocal(STORAGE_KEYS.places, next);
    setSelectedPlace(null);
  }

  useEffect(() => {
    if (!activeContainer) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveContainer(null);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activeContainer]);

  const upcomingItems = [
    ...anime
      .filter((item) => item.status === "plan_to_watch")
      .map((item) => ({ kind: "anime" as const, item, title: item.title })),
    ...movies
      .filter((item) => item.status === "watchlist")
      .map((item) => ({ kind: "movie" as const, item, title: item.title })),
    ...places
      .filter((item) => item.status === "bucket_list")
      .map((item) => ({ kind: "place" as const, item, title: item.name })),
  ];

  const containerCounts: Record<CargoContainerId, number> = {
    books: books.length,
    anime: anime.length,
    movies: movies.length,
    places: places.length,
    upcoming: upcomingItems.length,
  };
  const activeContainerInfo = CARGO_CONTAINERS.find(
    (container) => container.id === activeContainer,
  );
  const hoveredContainerInfo = CARGO_CONTAINERS.find(
    (container) => container.id === hoveredContainer,
  );

  return (
    <main className={styles["cargo-page"]}>
      <section className={styles["cargo-yard"]} aria-label="Your collection containers">
        <p className={styles["cargo-hint"]}>
          Select a container to step inside and browse your collection
        </p>

        <div
          className={`${styles["cargo-camera"]} ${
            hoveredContainer ? styles["cargo-camera-hover"] : ""
          }`}
          onPointerLeave={() => setHoveredContainer(null)}
        >
          <Image
            className={styles["cargo-photo"]}
            src="/images/cargo-shelves/containers.webp"
            alt="Five stacked shipping containers for books, anime, movies, places, and upcoming plans"
            width={1026}
            height={500}
            preload
            draggable={false}
          />
          <svg
            className={styles["cargo-hit-map"]}
            viewBox="0 0 1026 500"
            role="group"
            aria-label="Choose a collection container"
          >
            {CARGO_CONTAINERS.map((container) => (
              <polygon
                key={container.id}
                className={`${styles["cargo-hit"]} ${
                  hoveredContainer === container.id ? styles["cargo-hit-active"] : ""
                }`}
                points={container.polygon}
                tabIndex={0}
                role="button"
                aria-label={`Open ${container.description}, ${containerCounts[container.id]} items`}
                onPointerEnter={() => setHoveredContainer(container.id)}
                onFocus={() => setHoveredContainer(container.id)}
                onBlur={() => setHoveredContainer(null)}
                onClick={() => setActiveContainer(container.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setActiveContainer(container.id);
                  }
                }}
              />
            ))}
          </svg>
          {hoveredContainerInfo && (
            <div
              className={styles["cargo-hover-tag"]}
              style={{
                left: `${(hoveredContainerInfo.center.x / 1026) * 100}%`,
                top: `${(hoveredContainerInfo.center.y / 500) * 100}%`,
                "--cargo-accent": hoveredContainerInfo.color,
              } as CSSProperties}
              aria-hidden="true"
            >
              <span>{hoveredContainerInfo.code}</span>
              <strong>{hoveredContainerInfo.description}</strong>
              <span>{containerCounts[hoveredContainerInfo.id]} items · Enter</span>
            </div>
          )}
        </div>

        <nav className={styles["cargo-dock"]} aria-label="Choose a container">
          {CARGO_CONTAINERS.map((container) => (
            <button
              key={container.id}
              type="button"
              className={styles["cargo-dock-button"]}
              onPointerEnter={() => setHoveredContainer(container.id)}
              onPointerLeave={() => setHoveredContainer(null)}
              onFocus={() => setHoveredContainer(container.id)}
              onBlur={() => setHoveredContainer(null)}
              onClick={() => setActiveContainer(container.id)}
            >
              <span style={{ backgroundColor: container.color }} aria-hidden="true" />
              {container.label}
              <small>{containerCounts[container.id]}</small>
            </button>
          ))}
        </nav>
      </section>

      {activeContainer && activeContainerInfo && (
        <section
          className={styles["cargo-portal"]}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeContainerInfo.description} container`}
          style={{ "--cargo-accent": activeContainerInfo.color } as CSSProperties}
        >
          <div className={styles["cargo-interior"]}>
            <header className={styles["cargo-interior-header"]}>
              <button
                type="button"
                className={styles["cargo-exit"]}
                onClick={() => setActiveContainer(null)}
              >
                <ArrowLeft size={16} /> Exit yard
              </button>
              <div className={styles["cargo-interior-title"]}>
                <span>{activeContainerInfo.code}</span>
                <h2>{activeContainerInfo.description}</h2>
                <p>{containerCounts[activeContainer]} items inside</p>
              </div>
              {activeContainer !== "upcoming" && (
                <button
                  type="button"
                  className={styles["cargo-add"]}
                  onClick={() => {
                    if (activeContainer === "books") setBookForm({ open: true, editing: null });
                    if (activeContainer === "anime") setAnimeForm({ open: true, editing: null });
                    if (activeContainer === "movies") setMovieForm({ open: true, editing: null });
                    if (activeContainer === "places") setPlaceForm({ open: true, editing: null });
                  }}
                >
                  <Plus size={16} /> Add item
                </button>
              )}
            </header>

            <div className={styles["cargo-bay-scroll"]}>
              {activeContainer === "books" && (
                <BooksShelf
                  books={books}
                  onAddBook={() => setBookForm({ open: true, editing: null })}
                  onSelectBook={setSelectedBook}
                />
              )}
              {activeContainer === "anime" && (
                <AnimeShelf
                  items={anime}
                  onAddAnime={() => setAnimeForm({ open: true, editing: null })}
                  onSelectAnime={setSelectedAnime}
                />
              )}
              {activeContainer === "movies" && (
                <MoviesShelf
                  items={movies}
                  onAddMovie={() => setMovieForm({ open: true, editing: null })}
                  onSelectMovie={setSelectedMovie}
                />
              )}
              {activeContainer === "places" && (
                <PlacesShelf
                  places={places}
                  onAddPlace={() => setPlaceForm({ open: true, editing: null })}
                  onSelectPlace={setSelectedPlace}
                />
              )}
              {activeContainer === "upcoming" && (
                <div className={styles["cargo-upcoming-list"]}>
                  {upcomingItems.length === 0 ? (
                    <p className={styles["cargo-empty"]}>
                      Nothing queued yet. Add something to your anime, movie, or places collection and mark it as planned.
                    </p>
                  ) : (
                    upcomingItems.map((entry) => (
                      <button
                        key={`${entry.kind}-${entry.item.id}`}
                        type="button"
                        className={styles["cargo-upcoming-item"]}
                        onClick={() => {
                          if (entry.kind === "anime") setSelectedAnime(entry.item);
                          if (entry.kind === "movie") setSelectedMovie(entry.item);
                          if (entry.kind === "place") setSelectedPlace(entry.item);
                        }}
                      >
                        <span>{entry.kind === "anime" ? "ANIME" : entry.kind === "movie" ? "MOVIE" : "PLACE"}</span>
                        <strong>{entry.title}</strong>
                        <ChevronDown size={16} />
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
          <div className={`${styles["cargo-steel-door"]} ${styles["cargo-steel-door-left"]}`} aria-hidden="true" />
          <div className={`${styles["cargo-steel-door"]} ${styles["cargo-steel-door-right"]}`} aria-hidden="true" />
        </section>
      )}

      {/* Opened Item Cards */}
      {selectedBook && (
        <BookCardModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          onEdit={() => {
            setBookForm({ open: true, editing: selectedBook });
            setSelectedBook(null);
          }}
          onDelete={() => void deleteBook(selectedBook)}
        />
      )}

      {selectedAnime && (
        <MangaCardModal
          item={selectedAnime}
          onClose={() => setSelectedAnime(null)}
          onEdit={() => {
            setAnimeForm({ open: true, editing: selectedAnime });
            setSelectedAnime(null);
          }}
          onDelete={() => void deleteAnime(selectedAnime)}
        />
      )}

      {selectedMovie && (
        <MovieCardModal
          item={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          onEdit={() => {
            setMovieForm({ open: true, editing: selectedMovie });
            setSelectedMovie(null);
          }}
          onDelete={() => void deleteMovie(selectedMovie)}
        />
      )}

      {selectedPlace && (
        <PlaceFlipCardModal
          place={selectedPlace}
          onClose={() => setSelectedPlace(null)}
          onEdit={() => {
            setPlaceForm({ open: true, editing: selectedPlace });
            setSelectedPlace(null);
          }}
          onDelete={() => void deletePlace(selectedPlace)}
        />
      )}

      {/* Add / Edit Forms */}
      {bookForm.open && (
        <BookFormModal
          initial={bookForm.editing}
          onClose={() => setBookForm({ open: false, editing: null })}
          onSave={saveBook}
        />
      )}

      {animeForm.open && (
        <AnimeFormModal
          initial={animeForm.editing}
          onClose={() => setAnimeForm({ open: false, editing: null })}
          onSave={saveAnime}
        />
      )}

      {movieForm.open && (
        <MovieFormModal
          initial={movieForm.editing}
          onClose={() => setMovieForm({ open: false, editing: null })}
          onSave={saveMovie}
        />
      )}

      {placeForm.open && (
        <PlaceFormModal
          initial={placeForm.editing}
          onClose={() => setPlaceForm({ open: false, editing: null })}
          onSave={savePlace}
        />
      )}
    </main>
  );
}
