"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { type ShelfPlace } from "./types";
import styles from "./Shelves.module.css";

export type PlacesShelfProps = {
  places: ShelfPlace[];
  onAddPlace: () => void;
  onSelectPlace: (place: ShelfPlace) => void;
};

const POLAROID_TILTS = [-2.5, 2.2, -1.8, 2.8, -2.1, 1.9, -2.6, 2.4];

export default function PlacesShelf({
  places,
  onAddPlace,
  onSelectPlace,
}: PlacesShelfProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  function scrollByOffset(delta: number) {
    scrollerRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  }

  const visitedCount = places.filter((p) => p.status === "visited").length;
  const bucketCount = places.length - visitedCount;

  return (
    <section
      className={styles["shelf-tier"]}
      aria-labelledby="places-shelf-heading"
    >
      <div className={styles["shelf-header-row"]}>
        <h2 id="places-shelf-heading" className={styles["shelf-plaque"]}>
          <span aria-hidden="true">📍</span> PLACES &amp; WANDERLUST <span aria-hidden="true">📍</span>
        </h2>
        <button
          type="button"
          className={styles["shelf-add-btn"]}
          onClick={onAddPlace}
        >
          <Plus size={14} /> Add Place
        </button>
      </div>

      <div className={`${styles["shelf-stage"]} ${styles["places-stage"]}`}>
        {/* Center horizontal scrollable hanging Polaroid twine */}
        <div className={styles["polaroid-carousel-wrap"]}>
          <button
            type="button"
            className={`${styles["scroll-arrow"]} ${styles["scroll-left"]}`}
            onClick={() => scrollByOffset(-280)}
            aria-label="Scroll places left"
          >
            <ChevronLeft size={18} />
          </button>

          <div
            ref={scrollerRef}
            className={styles["polaroid-track"]}
            role="region"
            aria-label="Scrollable hanging place photos"
          >
            <div className={styles["twine-line"]} aria-hidden="true" />
            {places.length === 0 && (
              <p className={styles["empty-place-note"]}>
                Your destinations will hang here when you add them.
              </p>
            )}
            {places.map((place, index) => {
              const tilt = POLAROID_TILTS[index % POLAROID_TILTS.length];
              return (
                <button
                  key={place.id}
                  type="button"
                  className={styles["polaroid-card"]}
                  style={{ ["--tilt" as string]: `${tilt}deg` }}
                  onClick={() => onSelectPlace(place)}
                  title={`${place.name} — click to flip & see local time`}
                  aria-label={`Open ${place.name} postcard`}
                >
                  <span className={styles["clothespin"]} aria-hidden="true" />
                  <div className={styles["place-text-card"]}>
                    {place.image_url ? (
                      <span
                        className={styles["place-photo"]}
                        role="img"
                        aria-label={`Photo of ${place.name}`}
                        style={{ backgroundImage: `url("${place.image_url}")` }}
                      />
                    ) : (
                      <span className={styles["place-card-pin"]} aria-hidden="true">
                        {place.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                    {place.status === "visited" && (
                      <span className={styles["visited-pin"]} aria-hidden="true">
                        VISITED
                      </span>
                    )}
                  </div>
                  <div className={styles["polaroid-caption"]}>
                    <strong>{place.name}</strong>
                    {place.country && <span>{place.country}</span>}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`${styles["scroll-arrow"]} ${styles["scroll-right"]}`}
            onClick={() => scrollByOffset(280)}
            aria-label="Scroll places right"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className={styles["shelf-counter"]}>
          {visitedCount} Visited · {bucketCount} Bucket List
        </div>
      </div>

      <div className={styles["shelf-plank"]} aria-hidden="true" />
    </section>
  );
}
