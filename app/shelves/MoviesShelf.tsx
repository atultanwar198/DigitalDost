"use client";

import { Film, Plus } from "lucide-react";
import {
  MediaProfileCard,
  MediaProfileGrid,
} from "@/components/ui/ShelfCards";
import { type ShelfMovie } from "./types";
import styles from "./Shelves.module.css";
import workspaceStyles from "./ShelfWorkspace.module.css";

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
  const watchedCount = items.filter((item) => item.status === "watched").length;

  return (
    <section
      className={styles["shelf-tier"]}
      aria-labelledby="movies-shelf-heading"
    >
      <div className={styles["shelf-header-row"]}>
        <h2 id="movies-shelf-heading" className={styles["shelf-plaque"]}>
          Movies &amp; cinema
        </h2>
        <button
          type="button"
          className={styles["shelf-add-btn"]}
          onClick={onAddMovie}
        >
          <Plus size={16} /> Add movie
        </button>
      </div>

      {items.length === 0 ? (
        <button
          type="button"
          className={workspaceStyles["empty-state"]}
          onClick={onAddMovie}
        >
          <span className={workspaceStyles["empty-icon"]}>
            <Film size={22} />
          </span>
          <strong>Your personal cinema starts here</strong>
          <span className={workspaceStyles["empty-description"]}>
            Collect films, keep your watchlist, and save favorite moments.
          </span>
          <span className={workspaceStyles["empty-action"]}>
            <Plus size={15} /> Add your first movie
          </span>
        </button>
      ) : (
        <MediaProfileGrid>
          {items.map((item) => (
            <MediaProfileCard
              key={item.id}
              category="movie"
              visualLabel="FILM"
              badge={item.status}
              handle={`CINEMA ARCHIVE${item.release_year ? ` · ${item.release_year}` : ""}`}
              title={item.title}
              bio={
                item.notes?.trim() ||
                "Keep a note of the scenes, stories, and films worth remembering."
              }
              icon={<Film aria-hidden="true" size={28} />}
              stats={[
                {
                  value: item.release_year == null ? "—" : String(item.release_year),
                  label: "Year",
                },
                { value: item.runtime_or_ep || "—", label: "Runtime" },
                {
                  value: item.status === "watchlist" ? "SAVED" : item.status,
                  label: "Status",
                },
              ]}
              actionLabel="OPEN FILM NOTES"
              onOpen={() => onSelectMovie(item)}
            />
          ))}
        </MediaProfileGrid>
      )}

      {items.length > 0 && (
        <p className={workspaceStyles["shelf-summary"]}>
          {items.length} {items.length === 1 ? "film" : "films"} collected
          <span aria-hidden="true">·</span>
          {watchedCount} watched
        </p>
      )}
    </section>
  );
}
