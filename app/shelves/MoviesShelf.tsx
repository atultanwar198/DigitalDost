"use client";

import { Plus } from "lucide-react";
import {
  MOVIE_SHOWCASE_POSTERS,
  MOVIE_STATUS_COLORS,
  MOVIE_STATUS_LABELS,
  type ShelfMovie,
} from "./types";
import { FilmProjectorProp } from "./ShelfProps";
import styles from "./Shelves.module.css";

export type MoviesShelfProps = {
  items: ShelfMovie[];
  onAddMovie: () => void;
  onSelectMovie: (item: ShelfMovie) => void;
};

export default function MoviesShelf({
  items,
  onAddMovie,
  onSelectMovie,
}: MoviesShelfProps) {
  const rightFrames = MOVIE_SHOWCASE_POSTERS.filter((p) => p.slot === "right");

  const watchedCount = items.filter((i) => i.status === "watched").length;

  return (
    <section
      className={styles["shelf-tier"]}
      aria-labelledby="movies-shelf-heading"
    >
      <div className={styles["shelf-header-row"]}>
        <h2 id="movies-shelf-heading" className={styles["shelf-plaque"]}>
          <span aria-hidden="true">🎬</span> MOVIES &amp; CINEMA <span aria-hidden="true">🍿</span>
        </h2>
        <button
          type="button"
          className={styles["shelf-add-btn"]}
          onClick={onAddMovie}
        >
          <Plus size={14} /> Add Movie
        </button>
      </div>

      <div className={`${styles["shelf-stage"]} ${styles["media-shelf-stage"]} ${styles["movie-media-shelf-stage"]}`}>
        {/* Left zone: Vintage film projector + dynamic movie Blu-ray/DVD spines */}
        <div className={styles["media-left-zone"]}>
          <div className={styles["props-cluster"]}>
            <FilmProjectorProp />
          </div>

          <div className={styles["manga-row"]}>
            {items.length === 0 ? (
              <button
                type="button"
                className={styles["empty-manga-slot"]}
                onClick={onAddMovie}
              >
                <Plus size={15} />
                <span>Add your first movie</span>
              </button>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={styles["movie-spine"]}
                  style={{
                    backgroundColor: item.spine_color || "#243449",
                  }}
                  onClick={() => onSelectMovie(item)}
                  title={`${item.title} · ${MOVIE_STATUS_LABELS[item.status]}`}
                  aria-label={`Open movie ${item.title}`}
                >
                  <span
                    className={styles["movie-accent-stripe"]}
                    style={{ backgroundColor: item.accent_color || "#e0ad48" }}
                    aria-hidden="true"
                  />
                  <span className={styles["movie-title"]}>{item.title}</span>
                  <span
                    className={styles["status-dot"]}
                    style={{ backgroundColor: MOVIE_STATUS_COLORS[item.status] }}
                    aria-hidden="true"
                  />
                  <span className={styles["movie-reel-tag"]}>HD</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right zone: 2 framed movie easels */}
        <div className={styles["right-frames-zone"]}>
          {rightFrames.map((frame) => (
            <figure key={frame.id} className={styles["easel-frame"]} title={frame.title}>
              <div className={styles["easel-inner"]}>
                <img src={frame.src} alt={frame.title} loading="lazy" />
              </div>
              <div className={styles["easel-legs"]} aria-hidden="true" />
            </figure>
          ))}
        </div>

        <div className={styles["shelf-counter"]}>
          {items.length} Movies Saved{watchedCount > 0 ? ` · ${watchedCount} Watched` : ""}
        </div>
      </div>

      <div className={styles["shelf-plank"]} aria-hidden="true" />
    </section>
  );
}
