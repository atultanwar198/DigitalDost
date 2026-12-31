"use client";

import { Clapperboard, Plus } from "lucide-react";
import {
  MediaProfileCard,
  MediaProfileGrid,
} from "@/components/ui/ShelfCards";
import { type ShelfAnime } from "./types";
import styles from "./Shelves.module.css";
import workspaceStyles from "./ShelfWorkspace.module.css";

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
  const watchingCount = items.filter((item) => item.status === "watching").length;

  return (
    <section
      className={styles["shelf-tier"]}
      aria-labelledby="anime-shelf-heading"
    >
      <div className={styles["shelf-header-row"]}>
        <h2 id="anime-shelf-heading" className={styles["shelf-plaque"]}>
          Anime &amp; manga
        </h2>
        <button
          type="button"
          className={styles["shelf-add-btn"]}
          onClick={onAddAnime}
        >
          <Plus size={16} /> Add title
        </button>
      </div>

      {items.length === 0 ? (
        <button
          type="button"
          className={workspaceStyles["empty-state"]}
          onClick={onAddAnime}
        >
          <span className={workspaceStyles["empty-icon"]}>
            <Clapperboard size={22} />
          </span>
          <strong>Start your anime &amp; manga list</strong>
          <span className={workspaceStyles["empty-description"]}>
            Save a series, track where you left off, and keep your notes.
          </span>
          <span className={workspaceStyles["empty-action"]}>
            <Plus size={15} /> Add your first title
          </span>
        </button>
      ) : (
        <MediaProfileGrid>
          {items.map((item) => (
            <MediaProfileCard
              key={item.id}
              category="anime"
              visualLabel={item.kind === "manga" ? "MANGA" : "ANIME"}
              badge={item.status.replaceAll("_", " ")}
              handle={item.kind === "manga" ? "MANGA ARCHIVE" : "ANIMATION ARCHIVE"}
              title={item.title}
              bio={
                item.notes?.trim() ||
                "Your next favorite arc is waiting. Keep your progress here."
              }
              icon={<Clapperboard aria-hidden="true" size={28} />}
              stats={[
                {
                  value: item.episodes == null ? "—" : String(item.episodes),
                  label: item.kind === "manga" ? "Chapters" : "Episodes",
                },
                {
                  value: item.season == null ? "—" : String(item.season),
                  label: item.kind === "manga" ? "Volume" : "Season",
                },
                {
                  value:
                    item.status === "plan_to_watch"
                      ? "PLANNED"
                      : item.status.replaceAll("_", " "),
                  label: "Status",
                },
              ]}
              actionLabel="OPEN SERIES PROFILE"
              onOpen={() => onSelectAnime(item)}
            />
          ))}
        </MediaProfileGrid>
      )}

      {items.length > 0 && (
        <p className={workspaceStyles["shelf-summary"]}>
          {items.length} {items.length === 1 ? "title" : "titles"} saved
          {watchingCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              {watchingCount} in progress
            </>
          )}
        </p>
      )}
    </section>
  );
}
