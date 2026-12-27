"use client";

import { Plus } from "lucide-react";
import {
  ANIME_SHOWCASE_POSTERS,
  ANIME_STATUS_COLORS,
  ANIME_STATUS_LABELS,
  type ShelfAnime,
} from "./types";
import {
  AstaFigureProp,
  BonsaiProp,
} from "./ShelfProps";
import styles from "./Shelves.module.css";

export type AnimeShelfProps = {
  items: ShelfAnime[];
  onAddAnime: () => void;
  onSelectAnime: (item: ShelfAnime) => void;
};

export default function AnimeShelf({
  items,
  onAddAnime,
  onSelectAnime,
}: AnimeShelfProps) {
  const rightFrames = ANIME_SHOWCASE_POSTERS.filter((p) => p.slot === "right");

  const watchingCount = items.filter((i) => i.status === "watching").length;

  return (
    <section
      className={styles["shelf-tier"]}
      aria-labelledby="anime-shelf-heading"
    >
      <div className={styles["shelf-header-row"]}>
        <h2 id="anime-shelf-heading" className={styles["shelf-plaque"]}>
          <span aria-hidden="true">⚡</span> ANIME &amp; MANGA <span aria-hidden="true">🎌</span>
        </h2>
        <button
          type="button"
          className={styles["shelf-add-btn"]}
          onClick={onAddAnime}
        >
          <Plus size={14} /> Add Anime / Manga
        </button>
      </div>

      <div className={`${styles["shelf-stage"]} ${styles["media-shelf-stage"]} ${styles["anime-media-shelf-stage"]}`}>
        {/* Left zone: Asta action figure + Dynamic Manga Book Elements */}
        <div className={styles["media-left-zone"]}>
          <div className={styles["props-cluster"]}>
            <AstaFigureProp />
          </div>

          <div className={styles["manga-row"]}>
            {items.length === 0 ? (
              <button
                type="button"
                className={styles["empty-manga-slot"]}
                onClick={onAddAnime}
              >
                <Plus size={15} />
                <span>Add manga / anime</span>
              </button>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={styles["manga-spine"]}
                  style={{
                    backgroundColor: item.spine_color || "#f3ede1",
                    borderTopColor: item.accent_color || "#c94c38",
                  }}
                  onClick={() => onSelectAnime(item)}
                  title={`${item.title} · ${ANIME_STATUS_LABELS[item.status]}`}
                  aria-label={`Open ${item.kind} ${item.title}`}
                >
                  <span
                    className={styles["manga-top-bar"]}
                    style={{ backgroundColor: item.accent_color || "#c94c38" }}
                    aria-hidden="true"
                  />
                  <span className={styles["manga-title"]}>{item.title}</span>
                  <span
                    className={styles["status-dot"]}
                    style={{ backgroundColor: ANIME_STATUS_COLORS[item.status] }}
                    aria-hidden="true"
                  />
                  <span className={styles["manga-vol-tag"]}>
                    {item.kind === "manga" ? "MG" : "AN"}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right zone: Bonsai tree + 2 framed wooden easel artworks */}
        <div className={styles["right-frames-zone"]}>
          <BonsaiProp />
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
          {items.length} Saved{watchingCount > 0 ? ` · ${watchingCount} Watching` : ""}
        </div>
      </div>

      <div className={styles["shelf-plank"]} aria-hidden="true" />
    </section>
  );
}
