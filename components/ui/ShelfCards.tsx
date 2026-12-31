/*
From Uiverse.io by joe-watson-sbf - https://uiverse.io/joe-watson-sbf/little-goat-24
MIT License, Copyright (c) joe-watson-sbf (Joseph Watzson)
*/
/*
From Uiverse.io by WattoRex - https://uiverse.io/WattoRex/odd-fish-37
MIT License, Copyright (c) WattoRex (Valentin Manier)
*/
"use client";

import type { ReactNode } from "react";
import styles from "./ShelfCards.module.css";

type PlaceCardProps = {
  name: string;
  country: string;
  imageUrl?: string;
  statusLabel: string;
  visitedDate?: string | null;
  notes: string;
};

export function PlaceFlipGrid({ children }: { children: ReactNode }) {
  return <div className={styles["place-flip-grid"]}>{children}</div>;
}

export function PlaceFlipCard({
  name,
  country,
  imageUrl,
  statusLabel,
  visitedDate,
  notes,
}: PlaceCardProps) {
  return (
    <article className={styles["place-flip-card"]}>
      <span
        className={styles["place-flip-image"]}
        style={{
          backgroundImage: imageUrl
            ? `url("${imageUrl}")`
            : "linear-gradient(135deg, #64748b, #1e293b)",
        }}
      />

      <span className={styles["place-flip-overlay"]} />

      {/* Top status */}
      <span className={styles["place-flip-status"]}>
        {statusLabel}
      </span>

      {/* Bottom content */}
      <span className={styles["place-flip-content"]}>
        <span className={styles["place-flip-title"]}>
          {name}
        </span>

        <span className={styles["place-flip-country"]}>
          {country || "A place on your map"}
        </span>

        {/* Place information */}
        <span className={styles["place-flip-meta"]}>
          <span className={styles["place-flip-meta-item"]}>
            <span>◉</span>
            {statusLabel}
          </span>

          {visitedDate && (
            <span className={styles["place-flip-meta-item"]}>
              <span>✈</span>
              {visitedDate}
            </span>
          )}
        </span>

        {/* Notes */}
        {notes && (
          <span className={styles["place-flip-notes"]}>
            {notes}
          </span>
        )}
      </span>
    </article>
  );
}


export type MediaProfileStat = {
  value: string;
  label: string;
};

type MediaProfileCardProps = {
  category: "book" | "anime" | "movie";
  visualLabel: string;
  badge: string;
  handle: string;
  title: string;
  bio: string;
  icon: ReactNode;
  stats: MediaProfileStat[];
  actionLabel: string;
  onOpen: () => void;
};

const categoryStyles = {
  book: styles["media-profile-book"],
  anime: styles["media-profile-anime"],
  movie: styles["media-profile-movie"],
} satisfies Record<MediaProfileCardProps["category"], string>;

export function MediaProfileGrid({ children }: { children: ReactNode }) {
  return <div className={styles["media-profile-grid"]}>{children}</div>;
}

export function MediaProfileCard({
  category,
  visualLabel,
  badge,
  handle,
  title,
  bio,
  icon,
  stats,
  actionLabel,
  onOpen,
}: MediaProfileCardProps) {
  return (
    <article
      className={`${styles["media-profile-card"]} ${categoryStyles[category]}`}
    >
      <div className={styles["media-profile-photo"]}>
        <span className={styles["media-profile-photo-num"]}>{visualLabel}</span>
        <span className={styles["media-profile-avatar"]}>{icon}</span>
        <span className={styles["media-profile-status"]}>● {badge}</span>
      </div>
      <div className={styles["media-profile-body"]}>
        <span className={styles["media-profile-handle"]}>{handle}</span>
        <h3 className={styles["media-profile-name"]}>{title}</h3>
        <p className={styles["media-profile-bio"]}>{bio}</p>
      </div>
      <div className={styles["media-profile-stats"]}>
        {stats.map((stat) => (
          <div key={stat.label}>
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>
      <button
        type="button"
        className={styles["media-profile-action"]}
        onClick={onOpen}
      >
        {actionLabel} <span aria-hidden="true">↗</span>
      </button>
    </article>
  );
}
