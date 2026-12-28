"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Calendar,
  Edit3,
  Film,
  RotateCw,
  Trash2,
  X,
} from "lucide-react";
import {
  ANIME_STATUS_COLORS,
  ANIME_STATUS_LABELS,
  BOOK_SPINE_PALETTE,
  MANGA_ACCENT_PALETTE,
  MOVIE_SPINE_PALETTE,
  MOVIE_STATUS_COLORS,
  MOVIE_STATUS_LABELS,
  PLACE_STATUS_LABELS,
  formatReadableDate,
  type AnimeKind,
  type AnimeStatus,
  type MovieStatus,
  type PlaceStatus,
  type ShelfAnime,
  type ShelfBook,
  type ShelfMovie,
  type ShelfPlace,
} from "./types";
import styles from "./Shelves.module.css";

/* -------------------------------------------------------------------------- */
/* Opened Hardcover Book Card                                                  */
/* -------------------------------------------------------------------------- */

export function BookCardModal({
  book,
  onClose,
  onEdit,
  onDelete,
}: {
  book: ShelfBook;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className={styles["modal-backdrop"]} onClick={onClose} role="dialog" aria-modal="true" aria-label={book.title}>
      <div className={styles["opened-book-shell"]} onClick={(e) => e.stopPropagation()}>
        <button type="button" className={styles["modal-close"]} onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <div className={styles["opened-book-spread"]} style={{ borderColor: book.spine_color }}>
          {/* Left cover/title page */}
          <div className={styles["book-page-left"]} style={{ borderTopColor: book.spine_color }}>
            <div className={styles["bookmark-ribbon"]} style={{ backgroundColor: book.spine_color }} />
            <span className={styles["card-kicker"]}>
              <BookOpen size={14} /> Hardcover Edition
            </span>
            <h3 className={styles["spread-title"]}>{book.title}</h3>
            <div className={styles["meta-chips"]}>
              <span className={styles["meta-chip"]}>
                <strong>{book.pages}</strong> pages
              </span>
              <span className={styles["meta-chip"]}>
                <Calendar size={13} /> Started {formatReadableDate(book.started_at)}
              </span>
            </div>
          </div>

          <div className={styles["book-gutter"]} aria-hidden="true" />

          {/* Right notes page */}
          <div className={styles["book-page-right"]}>
            <h4>Notes &amp; Highlights</h4>
            <p className={styles["spread-body"]}>
              {book.info?.trim() || "No notes saved yet. Click Edit to add your thoughts, quotes, or chapter reflections."}
            </p>
            <div className={styles["modal-actions"]}>
              <button type="button" className={styles["action-btn"]} onClick={onEdit}>
                <Edit3 size={14} /> Edit
              </button>
              <button type="button" className={`${styles["action-btn"]} ${styles["danger-btn"]}`} onClick={onDelete}>
                <Trash2 size={14} /> Remove
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Opened Manga / Anime Tankōbon Card                                          */
/* -------------------------------------------------------------------------- */

export function MangaCardModal({
  item,
  onClose,
  onEdit,
  onDelete,
}: {
  item: ShelfAnime;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className={styles["modal-backdrop"]} onClick={onClose} role="dialog" aria-modal="true" aria-label={item.title}>
      <div className={styles["manga-card-modal"]} onClick={(e) => e.stopPropagation()}>
        <button type="button" className={styles["modal-close"]} onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <div className={styles["manga-spread"]}>
          <div className={styles["manga-cover-side"]} style={{ backgroundColor: item.accent_color }}>
            <span className={styles["manga-badge"]}>{item.kind === "manga" ? "MANGA" : "ANIME"}</span>
            <h3>{item.title}</h3>
            <div className={styles["manga-jp-line"]}>
              <span>VOL. {item.season ?? "1"}</span>
              <span>·</span>
              <span>{item.kind === "manga" ? "CH" : "EP"} {item.episodes ?? "—"}</span>
            </div>
          </div>

          <div className={styles["manga-info-side"]}>
            <span
              className={styles["status-pill"]}
              style={{ backgroundColor: ANIME_STATUS_COLORS[item.status] }}
            >
              {ANIME_STATUS_LABELS[item.status]}
            </span>

            <dl className={styles["detail-grid"]}>
              <div>
                <dt>{item.kind === "manga" ? "Chapters" : "Episodes"}</dt>
                <dd>{item.episodes ?? "Not set"}</dd>
              </div>
              <div>
                <dt>{item.kind === "manga" ? "Volume" : "Season"}</dt>
                <dd>{item.season ?? "Not set"}</dd>
              </div>
            </dl>

            <p className={styles["spread-body"]}>
              {item.notes?.trim() || "Track your favorite arcs, characters, or episode notes here."}
            </p>

            <div className={styles["modal-actions"]}>
              <button type="button" className={styles["action-btn"]} onClick={onEdit}>
                <Edit3 size={14} /> Edit
              </button>
              <button type="button" className={`${styles["action-btn"]} ${styles["danger-btn"]}`} onClick={onDelete}>
                <Trash2 size={14} /> Remove
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Opened Movie Cinema Card                                                    */
/* -------------------------------------------------------------------------- */

export function MovieCardModal({
  item,
  onClose,
  onEdit,
  onDelete,
}: {
  item: ShelfMovie;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className={styles["modal-backdrop"]} onClick={onClose} role="dialog" aria-modal="true" aria-label={item.title}>
      <div className={styles["movie-card-modal"]} onClick={(e) => e.stopPropagation()}>
        <button type="button" className={styles["modal-close"]} onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <div className={styles["movie-spread"]} style={{ borderTopColor: item.accent_color }}>
          <div className={styles["movie-ticket-side"]} style={{ backgroundColor: item.spine_color }}>
            <span className={styles["card-kicker-light"]}>
              <Film size={14} /> CINEMA ARCHIVE
            </span>
            <h3>{item.title}</h3>
            <div className={styles["ticket-meta"]}>
              <span>{item.release_year ?? "Year N/A"}</span>
              <span>•</span>
              <span>{item.runtime_or_ep || "Feature Film"}</span>
            </div>
          </div>

          <div className={styles["movie-info-side"]}>
            <span
              className={styles["status-pill"]}
              style={{ backgroundColor: MOVIE_STATUS_COLORS[item.status] }}
            >
              {MOVIE_STATUS_LABELS[item.status]}
            </span>

            <p className={styles["spread-body"]}>
              {item.notes?.trim() || "Save your review, favorite scenes, or who you watched this with."}
            </p>

            <div className={styles["modal-actions"]}>
              <button type="button" className={styles["action-btn"]} onClick={onEdit}>
                <Edit3 size={14} /> Edit
              </button>
              <button type="button" className={`${styles["action-btn"]} ${styles["danger-btn"]}`} onClick={onDelete}>
                <Trash2 size={14} /> Remove
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3D Flip Polaroid Place Card (back side shows saved place details)            */
/* -------------------------------------------------------------------------- */

export function PlaceFlipCardModal({
  place,
  onClose,
  onEdit,
  onDelete,
}: {
  place: ShelfPlace;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className={styles["modal-backdrop"]} onClick={onClose} role="dialog" aria-modal="true" aria-label={place.name}>
      <div className={styles["place-modal-wrap"]} onClick={(e) => e.stopPropagation()}>
        <button type="button" className={styles["modal-close"]} onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <div
          className={`${styles["flip-scene"]}`}
          onClick={() => setFlipped((f) => !f)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
          aria-label={flipped ? "Show front of place card" : "Flip card to see saved place details"}
        >
          <div className={`${styles["flip-card"]} ${flipped ? styles["is-flipped"] : ""}`}>
            {/* FRONT SIDE */}
            <div className={styles["flip-front"]}>
              <div className={styles["place-detail-cover"]}>
                {place.image_url && (
                  <span
                    className={styles["place-detail-photo"]}
                    role="img"
                    aria-label={`Photo of ${place.name}`}
                    style={{ backgroundImage: `url("${place.image_url}")` }}
                  />
                )}
                <span className={styles["place-badge"]}>
                  {PLACE_STATUS_LABELS[place.status]}
                </span>
                {!place.image_url && (
                  <div className={styles["place-detail-monogram"]} aria-hidden="true">
                    {place.country ? place.country.slice(0, 2).toUpperCase() : "PIN"}
                  </div>
                )}
                <h3>{place.name}</h3>
                {place.country && <p>{place.country}</p>}
              </div>
              <div className={styles["flip-front-caption"]}>
                <span className={styles["flip-hint"]}>
                  <RotateCw size={13} /> Flip for saved info
                </span>
              </div>
            </div>

            {/* BACK SIDE — Saved place details */}
            <div className={styles["flip-back"]}>
              <div className={styles["postcard-airmail"]} aria-hidden="true" />
              <div className={styles["postcard-header"]}>
                <div>
                  <span className={styles["card-kicker"]}>PLACE DETAILS</span>
                  <h3>{place.name}</h3>
                </div>
                <div className={styles["postcard-stamp"]}>
                  <span>{place.country ? place.country.slice(0, 3).toUpperCase() : "AIR"}</span>
                  <small>MAIL</small>
                </div>
              </div>

              <div className={styles["place-saved-info"]}>
                <div className={styles["place-info-row"]}>
                  <span>Status</span>
                  <strong>{PLACE_STATUS_LABELS[place.status]}</strong>
                </div>
                <div className={styles["place-info-row"]}>
                  <span>Timezone</span>
                  <strong>{place.timezone || "Not set"}</strong>
                </div>
                {place.visited_at && (
                  <div className={styles["place-info-row"]}>
                    <span>Visited</span>
                    <strong>{formatReadableDate(place.visited_at)}</strong>
                  </div>
                )}
                <div className={styles["place-info-notes"]}>
                  <span>My notes</span>
                  <p>{place.notes || "No notes saved for this place yet."}</p>
                </div>
              </div>

              <span className={styles["flip-hint-back"]}>
                <RotateCw size={13} /> Click card to flip back
              </span>
            </div>
          </div>
        </div>

        <div className={styles["place-modal-actions"]}>
          <button
            type="button"
            className={styles["action-btn"]}
            onClick={() => setFlipped((f) => !f)}
          >
          <RotateCw size={14} /> {flipped ? "Show Place" : "Show Saved Details"}
          </button>
          <button type="button" className={styles["action-btn"]} onClick={onEdit}>
            <Edit3 size={14} /> Edit
          </button>
          <button
            type="button"
            className={`${styles["action-btn"]} ${styles["danger-btn"]}`}
            onClick={onDelete}
          >
            <Trash2 size={14} /> Remove
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Add / Edit Forms                                                            */
/* -------------------------------------------------------------------------- */

export function BookFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial?: ShelfBook | null;
  onClose: () => void;
  onSave: (payload: Omit<ShelfBook, "id">) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [pages, setPages] = useState(String(initial?.pages ?? ""));
  const [startedAt, setStartedAt] = useState(
    initial?.started_at ?? new Date().toISOString().slice(0, 10),
  );
  const [info, setInfo] = useState(initial?.info ?? "");
  const [spineColor, setSpineColor] = useState(
    initial?.spine_color ?? BOOK_SPINE_PALETTE[0],
  );
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !Number(pages)) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        pages: Number(pages),
        started_at: startedAt,
        info: info.trim(),
        spine_color: spineColor,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles["modal-backdrop"]} onClick={onClose} role="dialog" aria-modal="true">
      <form className={styles["form-modal"]} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <button type="button" className={styles["modal-close"]} onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <h3>{initial ? "Edit Book" : "Add a Book to Shelf"}</h3>

        <label className={styles["form-field"]}>
          <span>Book Name *</span>
          <input
            type="text"
            required
            placeholder="e.g. Atomic Habits"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        <div className={styles["form-row-2"]}>
          <label className={styles["form-field"]}>
            <span>Pages *</span>
            <input
              type="number"
              required
              min={1}
              max={20000}
              placeholder="320"
              value={pages}
              onChange={(e) => setPages(e.target.value)}
            />
          </label>
          <label className={styles["form-field"]}>
            <span>Date of Start *</span>
            <input
              type="date"
              required
              value={startedAt}
              onChange={(e) => setStartedAt(e.target.value)}
            />
          </label>
        </div>

        <label className={styles["form-field"]}>
          <span>Info / Notes</span>
          <textarea
            rows={3}
            placeholder="Author, favorite quote, or reading notes..."
            value={info}
            onChange={(e) => setInfo(e.target.value)}
          />
        </label>

        <div className={styles["form-field"]}>
          <span>Spine Color</span>
          <div className={styles["swatch-row"]}>
            {BOOK_SPINE_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                className={`${styles["swatch"]} ${spineColor === c ? styles["swatch-active"] : ""}`}
                style={{ backgroundColor: c }}
                onClick={() => setSpineColor(c)}
                aria-label={`Select color ${c}`}
              />
            ))}
          </div>
        </div>

        <div className={styles["form-footer"]}>
          <button type="button" className={styles["action-btn"]} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={styles["primary-btn"]} disabled={saving}>
            {saving ? "Saving..." : initial ? "Save Changes" : "Place on Shelf"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function AnimeFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial?: ShelfAnime | null;
  onClose: () => void;
  onSave: (payload: Omit<ShelfAnime, "id">) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [kind, setKind] = useState<AnimeKind>(initial?.kind ?? "anime");
  const [episodes, setEpisodes] = useState(
    initial?.episodes !== null && initial?.episodes !== undefined ? String(initial.episodes) : "",
  );
  const [season, setSeason] = useState(
    initial?.season !== null && initial?.season !== undefined ? String(initial.season) : "",
  );
  const [status, setStatus] = useState<AnimeStatus>(initial?.status ?? "watching");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [accentColor, setAccentColor] = useState(
    initial?.accent_color ?? MANGA_ACCENT_PALETTE[0],
  );
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        kind,
        episodes: episodes === "" ? null : Number(episodes),
        season: season === "" ? null : Number(season),
        status,
        notes: notes.trim(),
        spine_color: initial?.spine_color ?? "#f5efe3",
        accent_color: accentColor,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles["modal-backdrop"]} onClick={onClose} role="dialog" aria-modal="true">
      <form className={styles["form-modal"]} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <button type="button" className={styles["modal-close"]} onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <h3>{initial ? "Edit Anime / Manga" : "Add Anime or Manga"}</h3>

        <label className={styles["form-field"]}>
          <span>Name *</span>
          <input
            type="text"
            required
            placeholder="e.g. Black Clover"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        <div className={styles["form-row-2"]}>
          <label className={styles["form-field"]}>
            <span>Type</span>
            <select value={kind} onChange={(e) => setKind(e.target.value as AnimeKind)}>
              <option value="anime">Anime</option>
              <option value="manga">Manga</option>
            </select>
          </label>
          <label className={styles["form-field"]}>
            <span>Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value as AnimeStatus)}>
              {Object.entries(ANIME_STATUS_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className={styles["form-row-2"]}>
          <label className={styles["form-field"]}>
            <span>{kind === "manga" ? "Chapter" : "Episode"}</span>
            <input
              type="number"
              min={0}
              placeholder="170"
              value={episodes}
              onChange={(e) => setEpisodes(e.target.value)}
            />
          </label>
          <label className={styles["form-field"]}>
            <span>{kind === "manga" ? "Volume" : "Season"}</span>
            <input
              type="number"
              min={0}
              placeholder="1"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
            />
          </label>
        </div>

        <label className={styles["form-field"]}>
          <span>Notes</span>
          <textarea
            rows={2}
            placeholder="Favorite arc, thoughts..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <div className={styles["form-field"]}>
          <span>Manga Spine Accent</span>
          <div className={styles["swatch-row"]}>
            {MANGA_ACCENT_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                className={`${styles["swatch"]} ${accentColor === c ? styles["swatch-active"] : ""}`}
                style={{ backgroundColor: c }}
                onClick={() => setAccentColor(c)}
                aria-label={`Select accent ${c}`}
              />
            ))}
          </div>
        </div>

        <div className={styles["form-footer"]}>
          <button type="button" className={styles["action-btn"]} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={styles["primary-btn"]} disabled={saving}>
            {saving ? "Saving..." : initial ? "Save Changes" : "Add to Shelf"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function MovieFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial?: ShelfMovie | null;
  onClose: () => void;
  onSave: (payload: Omit<ShelfMovie, "id">) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [runtimeOrEp, setRuntimeOrEp] = useState(initial?.runtime_or_ep ?? "");
  const [releaseYear, setReleaseYear] = useState(
    initial?.release_year ? String(initial.release_year) : "",
  );
  const [status, setStatus] = useState<MovieStatus>(initial?.status ?? "watched");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [paletteIdx, setPaletteIdx] = useState(() => {
    const found = MOVIE_SPINE_PALETTE.findIndex((p) => p.spine === initial?.spine_color);
    return found >= 0 ? found : 0;
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const picked = MOVIE_SPINE_PALETTE[paletteIdx] ?? MOVIE_SPINE_PALETTE[0];
      await onSave({
        title: title.trim(),
        runtime_or_ep: runtimeOrEp.trim(),
        release_year: releaseYear === "" ? null : Number(releaseYear),
        status,
        notes: notes.trim(),
        spine_color: picked.spine,
        accent_color: picked.accent,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles["modal-backdrop"]} onClick={onClose} role="dialog" aria-modal="true">
      <form className={styles["form-modal"]} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <button type="button" className={styles["modal-close"]} onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <h3>{initial ? "Edit Movie" : "Add a Movie"}</h3>

        <label className={styles["form-field"]}>
          <span>Movie Name *</span>
          <input
            type="text"
            required
            placeholder="e.g. Interstellar"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        <div className={styles["form-row-2"]}>
          <label className={styles["form-field"]}>
            <span>Runtime / Part</span>
            <input
              type="text"
              placeholder="e.g. 2h 49m"
              value={runtimeOrEp}
              onChange={(e) => setRuntimeOrEp(e.target.value)}
            />
          </label>
          <label className={styles["form-field"]}>
            <span>Year</span>
            <input
              type="number"
              min={1888}
              max={2100}
              placeholder="2014"
              value={releaseYear}
              onChange={(e) => setReleaseYear(e.target.value)}
            />
          </label>
        </div>

        <label className={styles["form-field"]}>
          <span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as MovieStatus)}>
            {Object.entries(MOVIE_STATUS_LABELS).map(([k, lbl]) => (
              <option key={k} value={k}>
                {lbl}
              </option>
            ))}
          </select>
        </label>

        <label className={styles["form-field"]}>
          <span>Notes</span>
          <textarea
            rows={2}
            placeholder="Favorite scene, rating, thoughts..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <div className={styles["form-field"]}>
          <span>Case Color</span>
          <div className={styles["swatch-row"]}>
            {MOVIE_SPINE_PALETTE.map((p, i) => (
              <button
                key={p.spine}
                type="button"
                className={`${styles["swatch"]} ${paletteIdx === i ? styles["swatch-active"] : ""}`}
                style={{
                  background: `linear-gradient(135deg, ${p.spine} 60%, ${p.accent} 60%)`,
                }}
                onClick={() => setPaletteIdx(i)}
                aria-label={`Select movie case color ${i + 1}`}
              />
            ))}
          </div>
        </div>

        <div className={styles["form-footer"]}>
          <button type="button" className={styles["action-btn"]} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={styles["primary-btn"]} disabled={saving}>
            {saving ? "Saving..." : initial ? "Save Changes" : "Add to Shelf"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function PlaceFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial?: ShelfPlace | null;
  onClose: () => void;
  onSave: (payload: Omit<ShelfPlace, "id">, imageFile: File | null) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [country, setCountry] = useState(initial?.country ?? "");
  const [status, setStatus] = useState<PlaceStatus>(initial?.status ?? "bucket_list");
  const [visitedAt, setVisitedAt] = useState(initial?.visited_at ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState(initial?.image_url ?? "");
  const [imageError, setImageError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);

  function handleImageChange(file: File | null) {
    setImageError("");
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setImageError("Choose a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError("Choose an image smaller than 5 MB.");
      return;
    }

    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;
    setImageFile(file);
    setImagePreview(previewUrl);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setSaveError("");
    try {
      await onSave({
        name: name.trim(),
        country: country.trim(),
        image_url: initial?.image_url ?? "",
        status,
        timezone: initial?.timezone ?? "Asia/Kolkata",
        visited_at: visitedAt || null,
        notes: notes.trim(),
      }, imageFile);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save place.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles["modal-backdrop"]} onClick={onClose} role="dialog" aria-modal="true">
      <form className={styles["form-modal"]} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <button type="button" className={styles["modal-close"]} onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <h3>{initial ? "Edit Place" : "Pin a New Place"}</h3>

        <div className={styles["form-row-2"]}>
          <label className={styles["form-field"]}>
            <span>Place Name *</span>
            <input
              type="text"
              required
              placeholder="e.g. Kyoto"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className={styles["form-field"]}>
            <span>Country / Region</span>
            <input
              type="text"
              placeholder="e.g. Japan"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
          </label>
        </div>

        <label className={styles["form-field"]}>
          <span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as PlaceStatus)}>
            <option value="bucket_list">Bucket List</option>
            <option value="visited">Visited</option>
          </select>
        </label>

        <label className={`${styles["form-field"]} ${styles["place-photo-field"]}`}>
          <span>Place Photo</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(e) => handleImageChange(e.target.files?.[0] ?? null)}
          />
          <small>Choose an image from your device (JPG, PNG, WebP, or GIF; up to 5 MB).</small>
          {imagePreview && (
            <span
              className={styles["place-photo-preview"]}
              role="img"
              aria-label={`Photo preview for ${name || "place"}`}
              style={{ backgroundImage: `url("${imagePreview}")` }}
            />
          )}
          {imageError && <span className={styles["form-error"]}>{imageError}</span>}
        </label>

        {status === "visited" && (
          <label className={styles["form-field"]}>
            <span>Date Visited</span>
            <input
              type="date"
              value={visitedAt}
              onChange={(e) => setVisitedAt(e.target.value)}
            />
          </label>
        )}

        <label className={styles["form-field"]}>
          <span>Notes</span>
          <textarea
            rows={2}
            placeholder="Memories or spots to explore..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        {saveError && <p className={styles["form-error"]} role="alert">{saveError}</p>}

        <div className={styles["form-footer"]}>
          <button type="button" className={styles["action-btn"]} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={styles["primary-btn"]} disabled={saving}>
            {saving ? "Saving..." : initial ? "Save Changes" : "Pin Place"}
          </button>
        </div>
      </form>
    </div>
  );
}
