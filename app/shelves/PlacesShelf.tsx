/*
From Uiverse.io by joe-watson-sbf - https://uiverse.io/joe-watson-sbf/little-goat-24
MIT License, Copyright (c) joe-watson-sbf (Joseph Watzson)
*/
"use client";

import { MapPin, Plus } from "lucide-react";
import {
  PlaceFlipCard,
  PlaceFlipGrid,
} from "@/components/ui/ShelfCards";
import { PLACE_STATUS_LABELS, formatReadableDate, type ShelfPlace } from "./types";
import styles from "./Shelves.module.css";
import workspaceStyles from "./ShelfWorkspace.module.css";

export type PlacesShelfProps = {
  places: ShelfPlace[];
  onAddPlace: () => void;
};

export default function PlacesShelf({
  places,
  onAddPlace,
}: PlacesShelfProps) {
  const visitedCount = places.filter((place) => place.status === "visited").length;
  const bucketCount = places.length - visitedCount;

  return (
    <section
      className={styles["shelf-tier"]}
      aria-labelledby="places-shelf-heading"
    >
      <div className={styles["shelf-header-row"]}>
        <h2 id="places-shelf-heading" className={styles["shelf-plaque"]}>
          Places &amp; wanderlust
        </h2>
        <button
          type="button"
          className={styles["shelf-add-btn"]}
          onClick={onAddPlace}
        >
          <Plus size={16} /> Add place
        </button>
      </div>

      {places.length === 0 ? (
        <button
          type="button"
          className={workspaceStyles["empty-state"]}
          onClick={onAddPlace}
        >
          <span className={workspaceStyles["empty-icon"]}>
            <MapPin size={22} />
          </span>
          <strong>Make room for your next somewhere</strong>
          <span className={workspaceStyles["empty-description"]}>
            Save a place you have loved or one you hope to discover.
          </span>
          <span className={workspaceStyles["empty-action"]}>
            <Plus size={15} /> Add your first place
          </span>
        </button>
      ) : (
        <PlaceFlipGrid>
          {places.map((place) => (
            <PlaceFlipCard
              key={place.id}
              name={place.name}
              country={place.country}
              imageUrl={place.image_url}
              statusLabel={PLACE_STATUS_LABELS[place.status]}
              visitedDate={
                place.status === "visited" && place.visited_at
                  ? formatReadableDate(place.visited_at)
                  : null
              }
              notes={place.notes?.trim() ?? ""}
            />
          ))}
        </PlaceFlipGrid>
      )}

      {places.length > 0 && (
        <p className={workspaceStyles["shelf-summary"]}>
          {visitedCount} visited
          <span aria-hidden="true">·</span>
          {bucketCount} on your list
        </p>
      )}
    </section>
  );
}
