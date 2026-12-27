"use client";

import { useEffect, useState } from "react";
import { Lightbulb, Sparkles } from "lucide-react";

import BooksShelf from "./BooksShelf";
import AnimeShelf from "./AnimeShelf";
import MoviesShelf from "./MoviesShelf";
import PlacesShelf from "./PlacesShelf";
import { StringLights } from "./ShelfProps";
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
  DEFAULT_PLACES,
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
  const [places, setPlaces] = useState<ShelfPlace[]>(DEFAULT_PLACES);

  const [lampOn, setLampOn] = useState(true);
  const [lightsOn, setLightsOn] = useState(true);
  const [storageMode, setStorageMode] = useState<"supabase" | "local">("supabase");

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
          setPlaces((pJson.items ?? []).length > 0 ? pJson.items : DEFAULT_PLACES);
          setStorageMode("supabase");
        }
      } catch {
        if (!cancelled) {
          setBooks(readLocal<ShelfBook[]>(STORAGE_KEYS.books, []));
          setAnime(readLocal<ShelfAnime[]>(STORAGE_KEYS.anime, []));
          setMovies(readLocal<ShelfMovie[]>(STORAGE_KEYS.movies, []));
          setPlaces(readLocal<ShelfPlace[]>(STORAGE_KEYS.places, DEFAULT_PLACES));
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
  async function savePlace(payload: Omit<ShelfPlace, "id">) {
    const editing = placeForm.editing;

    if (storageMode === "supabase") {
      try {
        const res = await fetch(
          editing ? `${API_BASE}/places/${editing.id}` : `${API_BASE}/places`,
          {
            method: editing ? "PATCH" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          },
        );
        if (!res.ok) throw new Error("Supabase request failed");
        const { item } = await res.json();
        setPlaces((prev) =>
          editing ? prev.map((p) => (p.id === editing.id ? item : p)) : [...prev, item],
        );
        setSelectedPlace(editing ? item : null);
        setPlaceForm({ open: false, editing: null });
        return;
      } catch {
        setStorageMode("local");
      }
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

  return (
    <main className={styles["shelves-page"]}>
      <div className={styles["shelves-topbar"]}>
        <div>
          <h1 className={styles["page-title"]}>My Shelves</h1>
          <p className={styles["page-subtitle"]}>
            Books, anime &amp; manga, movies, and wanderlust memories in one warm wooden cabinet.
          </p>
        </div>

        <div className={styles["topbar-controls"]}>
          <button
            type="button"
            className={styles["lights-toggle"]}
            onClick={() => setLightsOn((v) => !v)}
            aria-pressed={lightsOn}
          >
            <Lightbulb size={15} />
            <span>{lightsOn ? "Lights On" : "Lights Off"}</span>
          </button>

          <span className={styles["storage-pill"]} title="Data storage status">
            <Sparkles size={13} />
            {storageMode === "supabase" ? "Supabase Synced" : "Local Preview Mode"}
          </span>
        </div>
      </div>

      {/* Wooden 5-Section Bookshelf Cabinet */}
      <div className={styles["bookcase-outer"]}>
        <div className={styles["bookcase-frame"]}>
          <div className={styles["bookcase-cornice"]}>
            <StringLights on={lightsOn} />
          </div>

          <div className={styles["bookcase-interior"]}>
            {/* Section 1: Books & Literature */}
            <BooksShelf
              books={books}
              lampOn={lampOn}
              onToggleLamp={() => setLampOn((on) => !on)}
              onAddBook={() => setBookForm({ open: true, editing: null })}
              onSelectBook={(book) => setSelectedBook(book)}
            />

            {/* Section 2: Anime & Manga */}
            <AnimeShelf
              items={anime}
              onAddAnime={() => setAnimeForm({ open: true, editing: null })}
              onSelectAnime={(item) => setSelectedAnime(item)}
            />

            {/* Section 3: Movies & Cinema */}
            <MoviesShelf
              items={movies}
              onAddMovie={() => setMovieForm({ open: true, editing: null })}
              onSelectMovie={(item) => setSelectedMovie(item)}
            />

            {/* Section 4: Places & Wanderlust */}
            <PlacesShelf
              places={places}
              onAddPlace={() => setPlaceForm({ open: true, editing: null })}
              onSelectPlace={(place) => setSelectedPlace(place)}
            />

            {/* Section 5: Reserved empty shelf for future treasures */}
            <section
              className={`${styles["shelf-tier"]} ${styles["empty-fifth-shelf"]}`}
              aria-labelledby="future-shelf-heading"
            >
              <div className={styles["shelf-header-row"]}>
                <h2 id="future-shelf-heading" className={styles["shelf-plaque"]}>
                  <span aria-hidden="true">📦</span> OTHER TREASURES &amp; WISHLIST <span aria-hidden="true">🎁</span>
                </h2>
              </div>
              <div className={`${styles["shelf-stage"]} ${styles["empty-stage"]}`}>
                <span className={styles["empty-note"]}>Reserved for future collections</span>
              </div>
              <div className={styles["shelf-plank"]} aria-hidden="true" />
            </section>
          </div>

          <div className={styles["bookcase-base"]} aria-hidden="true" />
        </div>
      </div>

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
