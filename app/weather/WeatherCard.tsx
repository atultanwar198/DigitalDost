"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { RotateCw } from "lucide-react";

import {
  WEATHER_CARD_THEMES,
  WEATHER_IMAGE_BASE_PATH,
  formatCardDate,
  getCurrentLocationWeather,
  getLocationErrorMessage,
  getLocationName,
  getWeather,
  getWeatherImageSrc,
  weatherInfo,
  type WeatherData,
} from "./weatherData";

import styles from "./WeatherCard.module.css";

export type WeatherCardProps = {
  temperature?: number;
  weatherCode?: number;
  locationName?: string;
  dateLabel?: string;
  conditionLabel?: string;
  latitude?: number;
  longitude?: number;
  weatherData?: WeatherData | null;
  href?: string;
  onClick?: () => void;
  imageBasePath?: string;
  compact?: boolean;
  showRefresh?: boolean;
  className?: string;
};

function toTitleCase(label: string) {
  return label
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function WeatherCard({
  temperature,
  weatherCode,
  locationName: locationProp,
  dateLabel,
  conditionLabel,
  latitude,
  longitude,
  weatherData: externalData,
  href,
  onClick,
  imageBasePath = WEATHER_IMAGE_BASE_PATH,
  compact = false,
  showRefresh,
  className = "",
}: WeatherCardProps) {
  const isControlled =
    typeof temperature === "number" && typeof weatherCode === "number";
  const hasExternalData = Boolean(externalData);
  const hasCoordinates =
    typeof latitude === "number" && typeof longitude === "number";
  const shouldFetch = !isControlled && !hasExternalData;

  const [fetchedData, setFetchedData] = useState<WeatherData | null>(null);
  const [resolvedCity, setResolvedCity] = useState(
    locationProp ?? "Current location",
  );
  const [loading, setLoading] = useState(shouldFetch);
  const [error, setError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (!shouldFetch) {
      setLoading(false);
      setError("");
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        if (hasCoordinates && latitude !== undefined && longitude !== undefined) {
          const [weather, city] = await Promise.all([
            getWeather(latitude, longitude),
            locationProp
              ? Promise.resolve(locationProp)
              : getLocationName(latitude, longitude),
          ]);

          if (!cancelled) {
            setFetchedData(weather);
            setResolvedCity(city);
          }
        } else {
          const { weather, locationName } = await getCurrentLocationWeather();

          if (!cancelled) {
            setFetchedData(weather);
            setResolvedCity(locationProp ?? locationName);
          }
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setFetchedData(null);
          setError(getLocationErrorMessage(err));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [shouldFetch, hasCoordinates, latitude, longitude, locationProp, refreshTick]);

  const activeData = externalData ?? fetchedData;
  const activeTemp = isControlled
    ? temperature
    : activeData?.current.temperature_2m;
  const activeCode = isControlled
    ? weatherCode
    : activeData?.current.weather_code;
  const activeCity = locationProp ?? resolvedCity;
  const activeDate =
    dateLabel ??
    (activeData?.current.time
      ? formatCardDate(activeData.current.time)
      : formatCardDate());

  const info = weatherInfo(activeCode ?? 3);
  const theme = WEATHER_CARD_THEMES[info.image];
  const displayLabel = toTitleCase(conditionLabel ?? info.label);
  const imgSrc = getWeatherImageSrc(info.image, imageBasePath);
  const canRefresh = showRefresh ?? shouldFetch;

  const cardStyle = {
    "--card-gradient": theme.gradient,
    "--card-shadow": theme.shadow,
  } as CSSProperties;

  const artStyle: CSSProperties = {
    right: theme.artOffset?.right ?? "-6px",
    top: theme.artOffset?.top,
    bottom: theme.artOffset?.bottom,
    height: theme.artOffset?.height ?? "118%",
    maxWidth: theme.artOffset?.maxWidth ?? "56%",
  };

  const innerContent = (
    <>
      {/* Clipped atmospheric gradient backdrop (rounded corners stay sharp while artwork pops out) */}
      <div className={styles["card-surface"]} aria-hidden="true">
        {theme.ambient === "rain" && <div className={styles["ambient-rain"]} />}
        {theme.ambient === "drizzle" && (
          <div className={styles["ambient-drizzle"]} />
        )}
        {theme.ambient === "snow" && <div className={styles["ambient-snow"]} />}
        {theme.ambient === "fog" && <div className={styles["ambient-fog"]} />}
        {theme.ambient === "sun" && <div className={styles["ambient-sun"]} />}
        {theme.ambient === "storm" && (
          <div className={styles["ambient-storm"]} />
        )}
      </div>

      {/* Left text column */}
      <div
        className={`${styles["card-content"]} ${
          theme.textTone === "light-strong" ? styles["text-strong"] : ""
        }`}
      >
        {loading ? (
          <>
            <div className={styles["skeleton-temp"]} aria-hidden="true" />
            <div className={styles["skeleton-title"]} aria-hidden="true" />
            <div className={styles["skeleton-meta"]} aria-hidden="true" />
            <span className={styles["sr-only"]}>
              Loading current weather...
            </span>
          </>
        ) : error && activeTemp === undefined ? (
          <>
            <div className={styles["card-error-title"]}>Weather paused</div>
            <p className={styles["card-error-text"]}>{error}</p>
          </>
        ) : (
          <>
            <div className={styles["card-temp"]}>
              <span className={styles["temp-value"]}>
                {Math.round(activeTemp ?? 0)}°
              </span>
              <span className={styles["temp-unit"]}>C</span>
            </div>

            <div className={styles["card-condition"]}>{displayLabel}</div>

            <div className={styles["card-meta"]}>
              <span>{activeDate}</span>
              <span aria-hidden="true"> · </span>
              <span>{activeCity}</span>
            </div>
          </>
        )}
      </div>

      {/* Right pop-out Indian folk-art PNG illustration */}
      {!loading && !(error && activeTemp === undefined) && (
        <div
          className={`${styles["card-art-wrap"]} ${
            theme.artMode === "scene" ? styles["art-scene"] : styles["art-cutout"]
          }`}
          style={artStyle}
          aria-hidden="true"
        >
          <img
            src={imgSrc}
            alt=""
            className={styles["card-art"]}
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
    </>
  );

  const wrapperClass = [
    styles["weather-card"],
    compact ? styles["compact"] : "",
    href || onClick ? styles["interactive"] : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClass} style={cardStyle}>
      {href ? (
        <a
          href={href}
          className={styles["card-hit-area"]}
          onClick={onClick}
          aria-label={
            activeTemp !== undefined
              ? `${Math.round(activeTemp)} degrees Celsius, ${displayLabel}, ${activeCity}. View full weather forecast.`
              : "View full weather forecast"
          }
        >
          {innerContent}
        </a>
      ) : onClick ? (
        <button
          type="button"
          className={styles["card-hit-area"]}
          onClick={onClick}
          aria-label={
            activeTemp !== undefined
              ? `${Math.round(activeTemp)} degrees Celsius, ${displayLabel}, ${activeCity}`
              : "Refresh weather"
          }
        >
          {innerContent}
        </button>
      ) : (
        <div className={styles["card-hit-area"]}>{innerContent}</div>
      )}

      {canRefresh && (
        <button
          type="button"
          className={styles["refresh-button"]}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setRefreshTick((tick) => tick + 1);
          }}
          disabled={loading}
          aria-label="Refresh weather"
          title="Refresh weather"
        >
          <RotateCw size={14} className={loading ? styles["spinning"] : ""} />
        </button>
      )}
    </div>
  );
}
