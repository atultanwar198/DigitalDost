"use client";

import { useState } from "react";
import { SHELVES_IMAGE_BASE } from "./types";
import styles from "./Shelves.module.css";

export function StringLights({ on }: { on: boolean }) {
  const bulbs = [
    { x: 55, y: 20 },
    { x: 112, y: 31 },
    { x: 170, y: 25 },
    { x: 228, y: 32 },
    { x: 290, y: 23 },
    { x: 356, y: 30 },
    { x: 422, y: 22 },
    { x: 492, y: 31 },
    { x: 562, y: 23 },
    { x: 632, y: 32 },
    { x: 702, y: 22 },
    { x: 772, y: 31 },
    { x: 842, y: 24 },
    { x: 912, y: 31 },
    { x: 970, y: 22 },
  ];

  return (
    <svg
      className={styles["string-lights"]}
      viewBox="0 0 1020 50"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 10 Q90 38 180 20 Q280 42 380 18 Q500 40 620 19 Q740 41 860 18 Q940 36 1020 12"
        stroke="#4f3722"
        strokeWidth="2"
        fill="none"
      />
      {bulbs.map((b, i) => (
        <g key={i}>
          {on && (
            <rect
              x={b.x - 8}
              y={b.y + 1}
              width="16"
              height="18"
              rx="2"
              fill="rgba(255, 224, 170, 0.28)"
            />
          )}
          <rect
            x={b.x - 6}
            y={b.y}
            width="12"
            height="16"
            rx="2"
            fill={on ? "#fff2c7" : "#bbb8ac"}
            stroke="#4a4a6a"
            strokeWidth="2"
          />
          <rect x={b.x - 3} y={b.y - 3} width="6" height="4" fill="#4a4a6a" />
          <rect x={b.x - 3} y={b.y + 16} width="6" height="4" fill="#4a4a6a" />
        </g>
      ))}
    </svg>
  );
}

export function BrassReadingLamp({
  on,
  onToggle,
}: {
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className={`${styles["prop-button"]} ${styles["lamp-prop"]}`}
      onClick={onToggle}
      title={on ? "Turn reading lamp off" : "Turn reading lamp on"}
      aria-label={on ? "Turn reading lamp off" : "Turn reading lamp on"}
      aria-pressed={on}
    >
      {on && <span className={styles["lamp-glow-cone"]} aria-hidden="true" />}
      <svg viewBox="0 0 110 88" width="94" height="74" aria-hidden="true">
        {/* Wall mount & brass arm */}
        <ellipse cx="14" cy="40" rx="8" ry="12" fill="#b38c43" stroke="#5a3f1a" strokeWidth="2" />
        <path d="M18 38 C32 22 50 22 64 32" stroke="#c89e4e" strokeWidth="5.5" fill="none" strokeLinecap="round" />
        <path d="M18 38 C32 22 50 22 64 32" stroke="#5a3f1a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        {/* Brass shade */}
        <path d="M40 30 L96 22 L100 38 L44 46 Z" fill="#d3a854" stroke="#5a3f1a" strokeWidth="2" />
        <ellipse cx="70" cy="39" rx="26" ry="5" fill={on ? "#fff5c4" : "#8e7346"} />
        {on && (
          <path d="M46 42 L94 36 L108 82 L28 82 Z" fill="rgba(255, 232, 152, 0.24)" />
        )}
      </svg>
    </button>
  );
}

export function AstaFigureProp() {
  return (
    <img
      src={`${SHELVES_IMAGE_BASE}/Asta-action-figer.png`}
      alt="Asta from Black Clover"
      className={styles["asta-img"]}
    />
  );
}

export function BonsaiProp() {
  const [rustle, setRustle] = useState(false);

  return (
    <button
      type="button"
      className={`${styles["prop-button"]} ${styles["bonsai-prop"]} ${
        rustle ? styles["prop-bounce"] : ""
      }`}
      onClick={() => {
        setRustle(false);
        requestAnimationFrame(() => setRustle(true));
      }}
      title="Miniature Japanese Bonsai"
      aria-label="Miniature bonsai tree"
    >
      <img
        src={`${SHELVES_IMAGE_BASE}/bonsai-tree.png`}
        alt=""
        className={styles["bonsai-img"]}
        aria-hidden="true"
      />
    </button>
  );
}

export function FilmProjectorProp() {
  const [rolling, setRolling] = useState(false);

  return (
    <button
      type="button"
      className={`${styles["prop-button"]} ${styles["projector-prop"]}`}
      onClick={() => setRolling((r) => !r)}
      title={rolling ? "Pause film reel" : "Play film reel"}
      aria-label="Vintage film projector"
      aria-pressed={rolling}
    >
      <svg viewBox="0 0 110 100" width="94" height="86" aria-hidden="true">
        {/* Tripod legs */}
        <path d="M48 64 L30 96 M56 64 L56 96 M64 64 L82 96" stroke="#3c342e" strokeWidth="3.5" strokeLinecap="round" />
        {/* Film reels */}
        <g className={rolling ? styles["reel-spin-left"] : ""}>
          <circle cx="36" cy="26" r="17" fill="#5e656b" stroke="#26282a" strokeWidth="2.4" />
          <circle cx="36" cy="26" r="5" fill="#26282a" />
          <circle cx="36" cy="17" r="3.2" fill="#d8cfc0" />
          <circle cx="28" cy="31" r="3.2" fill="#d8cfc0" />
          <circle cx="44" cy="31" r="3.2" fill="#d8cfc0" />
        </g>
        <g className={rolling ? styles["reel-spin-right"] : ""}>
          <circle cx="70" cy="26" r="17" fill="#5e656b" stroke="#26282a" strokeWidth="2.4" />
          <circle cx="70" cy="26" r="5" fill="#26282a" />
          <circle cx="70" cy="17" r="3.2" fill="#d8cfc0" />
          <circle cx="62" cy="31" r="3.2" fill="#d8cfc0" />
          <circle cx="78" cy="31" r="3.2" fill="#d8cfc0" />
        </g>
        {/* Body */}
        <rect x="26" y="42" width="52" height="26" rx="5" fill="#464d54" stroke="#222528" strokeWidth="2.2" />
        <rect x="34" y="48" width="24" height="14" rx="2" fill="#2b3035" />
        {/* Lens */}
        <path d="M78 48 L96 42 L96 66 L78 60 Z" fill="#68717a" stroke="#222528" strokeWidth="2" />
        {rolling && (
          <path d="M96 48 L110 38 L110 70 L96 60 Z" fill="rgba(255, 232, 168, 0.34)" />
        )}
      </svg>
    </button>
  );
}


