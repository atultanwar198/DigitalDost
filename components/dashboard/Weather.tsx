"use client";

import { useEffect, useState } from "react";
import {
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Droplets,
  Wind,
  Thermometer,
  MapPin,
  LocateFixed,
} from "lucide-react";

import styles from "./Weather.module.css";

type WeatherData = {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
  hourly: {
    time: string[];
    weather_code: number[];
    temperature_2m: number[];
  };
};

type DayPart = "morning" | "day" | "evening" | "night";

function weatherInfo(code: number) {
  switch (code) {
    case 0:
      return { Icon: Sun, label: "Sunny", image: "sunny" };
    case 1:
      return { Icon: Sun, label: "Mostly sunny", image: "mostly-sunny" };
    case 2:
      return { Icon: CloudSun, label: "Partly cloudy", image: "partly-cloudy" };
    case 3:
      return { Icon: Cloud, label: "Cloudy", image: "overcast" };
    case 45:
      return { Icon: CloudFog, label: "Foggy", image: "fog" };
    case 48:
      return { Icon: CloudFog, label: "Dense fog", image: "dense-fog" };
    case 51:
      return { Icon: CloudRain, label: "Light drizzle", image: "light-rain" };
    case 53:
      return {
        Icon: CloudRain,
        label: "Moderate drizzle",
        image: "moderate-rain",
      };
    case 55:
      return { Icon: CloudRain, label: "Heavy drizzle", image: "heavy-rain" };
    case 56:
      return {
        Icon: CloudRain,
        label: "Freezing drizzle",
        image: "light-rain",
      };
    case 57:
      return {
        Icon: CloudRain,
        label: "Freezing drizzle",
        image: "moderate-rain",
      };
    case 61:
      return { Icon: CloudRain, label: "Light rain", image: "light-rain" };
    case 63:
      return { Icon: CloudRain, label: "Moderate rain", image: "moderate-rain" };
    case 65:
      return { Icon: CloudRain, label: "Heavy rain", image: "heavy-rain" };
    case 66:
      return {
        Icon: CloudRain,
        label: "Freezing rain",
        image: "moderate-rain",
      };
    case 67:
      return { Icon: CloudRain, label: "Freezing rain", image: "heavy-rain" };
    case 71:
    case 73:
    case 75:
    case 77:
      return { Icon: CloudSnow, label: "Snowfall", image: "snow" };
    case 80:
    case 81:
    case 82:
      return { Icon: CloudRain, label: "Rain showers", image: "rain-showers" };
    case 85:
    case 86:
      return { Icon: CloudSnow, label: "Snow showers", image: "snow" };
    case 95:
      return {
        Icon: CloudLightning,
        label: "Thunderstorm",
        image: "thunderstorm",
      };
    case 96:
    case 99:
      return { Icon: CloudLightning, label: "Hailstorm", image: "hailstorm" };
    default:
      return { Icon: Cloud, label: "Unknown", image: "overcast" };
  }
}

function getDayPart(localTime?: string): DayPart {
  const hour = localTime ? Number(localTime.slice(11, 13)) : 12;

  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 16) return "day";
  if (hour >= 16 && hour < 20) return "evening";
  return "night";
}

function formatLocalHour(localTime: string) {
  const hour = Number(localTime.slice(11, 13));
  return `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;
}

async function getWeather(
  latitude: number,
  longitude: number
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min",
    hourly: "temperature_2m,weather_code",
    timezone: "auto",
    forecast_days: "7",
  });

  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?${params}`
  );

  if (!response.ok) {
    throw new Error("Unable to load weather.");
  }

  return response.json();
}

async function getCurrentLocationWeather(): Promise<WeatherData> {
  if (!navigator.geolocation) {
    throw new Error("Geolocation is not supported by your browser.");
  }

  const position = await new Promise<GeolocationPosition>(
    (resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        resolve,
        reject,
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 60000,
        }
      );
    }
  );

  return getWeather(position.coords.latitude, position.coords.longitude);
}

function getLocationErrorMessage(err: unknown) {
  if (typeof err === "object" && err !== null && "code" in err) {
    if (err.code === 1) {
      return "Location permission denied. Allow location access in your browser and try again.";
    }
    if (err.code === 2) {
      return "Your current location is unavailable.";
    }
    if (err.code === 3) {
      return "Location request timed out. Please try again.";
    }
    return "Unable to detect your location.";
  }

  return err instanceof Error ? err.message : "Something went wrong.";
}

export default function Weather() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedHourIndex, setSelectedHourIndex] = useState(0);

  async function loadCurrentLocation() {
    setLoading(true);
    setError("");

    try {
      const weather = await getCurrentLocationWeather();
      setData(weather);
      setSelectedHourIndex(0);
    } catch (err: unknown) {
      setData(null);
      setError(getLocationErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialLocation() {
      try {
        const weather = await getCurrentLocationWeather();
        if (!cancelled) {
          setData(weather);
          setSelectedHourIndex(0);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setData(null);
          setError(getLocationErrorMessage(err));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadInitialLocation();
    return () => {
      cancelled = true;
    };
  }, []);

  const current = data?.current;
  const hourlyStartIndex =
    current && data
      ? Math.max(
          data.hourly.time.findIndex(
            (time) => time.slice(0, 13) >= current.time.slice(0, 13),
          ),
          0,
        )
      : 0;
  const hourlyForecast =
    data && current
        ? data.hourly.time
            .slice(hourlyStartIndex, hourlyStartIndex + 24)
            .map((localTime, index) => {
              const forecastIndex = hourlyStartIndex + index;
              const { Icon, label, image } = weatherInfo(
                data.hourly.weather_code[forecastIndex],
              );

              return {
                Icon,
                image,
                label,
                localTime,
                time: index === 0 ? "Now" : formatLocalHour(localTime),
                temperature: data.hourly.temperature_2m[forecastIndex],
                weatherCode: data.hourly.weather_code[forecastIndex],
              };
            })
        : [];
  const activeHourIndex = Math.min(
    selectedHourIndex,
    Math.max(hourlyForecast.length - 1, 0),
  );
  const selectedForecast = hourlyForecast[activeHourIndex];
  const selectedWeather = weatherInfo(
    selectedForecast?.weatherCode ?? current?.weather_code ?? 3,
  );
  const { Icon: MainIcon, label } = selectedWeather;
  const dayPart = getDayPart(selectedForecast?.localTime ?? current?.time);
  const visibleHourlyStart = Math.min(
    Math.max(activeHourIndex - 2, 0),
    Math.max(hourlyForecast.length - 6, 0),
  );
  const visibleHourlyForecast = hourlyForecast.slice(
    visibleHourlyStart,
    visibleHourlyStart + 6,
  );

  return (
    <main
      className={`${styles["weather-page"]} ${styles[dayPart]} ${
        styles[`condition-${selectedWeather.image}`]
      }`}
    >
      <div className={styles["weather-container"]}>
        <header className={styles["weather-header"]}>
          <div className={styles["weather-brand"]}>
            <Sun className={styles["brand-icon"]} size={28} />
            <span>Weatherly</span>
            <span className={styles["brand-caption"]}>Local forecast</span>
          </div>

          <div className={styles["header-location"]}>
            <MapPin size={18} />
            <div>
              <span>Current location</span>
              <strong>
                {current ? formatLocalHour(current.time) : "Live weather"}
              </strong>
            </div>
            <button
              type="button"
              className={styles["location-button"]}
              onClick={() => void loadCurrentLocation()}
              disabled={loading}
              aria-label="Refresh weather for your current location"
            >
              <LocateFixed size={18} />
              <span>{loading ? "Locating..." : "Refresh"}</span>
            </button>
          </div>
        </header>

        {(loading || error) && (
          <p className={styles["weather-status"]} role="status">
            {loading
              ? "Detecting your location and loading weather..."
              : error}
          </p>
        )}

        {data && current && !loading && (
          <div className={styles["weather-layout"]}>
            <section
              className={styles["current-weather"]}
              aria-label="Weather at selected time"
            >
              <p className={styles["hero-eyebrow"]}>
                {selectedForecast?.time === "Now"
                  ? "YOUR LOCAL WEATHER"
                  : `FORECAST · ${selectedForecast?.time}`}
              </p>
              <div className={styles["hero-temperature"]}>
                <span>
                  {Math.round(
                    selectedForecast?.temperature ?? current.temperature_2m,
                  )}
                  °
                </span>
                <span className={styles["temperature-unit"]}>C</span>
              </div>
              <div className={styles["hero-condition"]}>
                <MainIcon size={38} strokeWidth={1.5} />
                <h1>{label}</h1>
              </div>
              <p className={styles["hero-summary"]}>
                Current details: feels like{" "}
                {Math.round(current.apparent_temperature)}°C
                <span aria-hidden="true"> · </span>
                wind {Math.round(current.wind_speed_10m)} km/h
                <span aria-hidden="true"> · </span>
                humidity {current.relative_humidity_2m}%
              </p>
              <p className={styles["hero-note"]}>
                A little forecast for wherever you are.
              </p>
            </section>

            <aside className={styles["forecast-panel"]}>
              <section aria-labelledby="highlights-heading">
                <h2 id="highlights-heading" className={styles["panel-heading"]}>
                  Today&apos;s highlights
                </h2>
                <div className={styles["highlights-grid"]}>
                  {[
                    {
                      Icon: Droplets,
                      title: "Humidity",
                      value: `${current.relative_humidity_2m}%`,
                    },
                    {
                      Icon: Wind,
                      title: "Wind",
                      value: `${Math.round(current.wind_speed_10m)} km/h`,
                    },
                    {
                      Icon: Thermometer,
                      title: "Feels like",
                      value: `${Math.round(current.apparent_temperature)}°`,
                    },
                  ].map(({ Icon, title, value }) => (
                    <div className={styles["highlight-card"]} key={title}>
                      <Icon size={19} />
                      <span>{title}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>
              </section>

              <section aria-labelledby="hourly-heading">
                <h2 id="hourly-heading" className={styles["panel-heading"]}>
                  Hourly forecast
                </h2>
                <div className={styles["hourly-grid"]}>
                  {visibleHourlyForecast.map(
                    ({ Icon, label: hourlyLabel, localTime, time, temperature }, index) => {
                      const forecastIndex = visibleHourlyStart + index;
                      const isSelected = forecastIndex === activeHourIndex;

                      return (
                        <button
                          type="button"
                          className={`${styles["hourly-card"]} ${
                            isSelected ? styles["selected-hour"] : ""
                          }`}
                          key={localTime}
                          aria-label={`${time}, ${hourlyLabel}, ${Math.round(temperature)} degrees`}
                          aria-pressed={isSelected}
                          onClick={() => setSelectedHourIndex(forecastIndex)}
                        >
                          <span>{time}</span>
                          <Icon size={22} />
                          <strong>{Math.round(temperature)}°</strong>
                        </button>
                      );
                    },
                  )}
                </div>
              </section>

              <section aria-labelledby="weekly-heading">
                <h2 id="weekly-heading" className={styles["panel-heading"]}>
                  7-day outlook
                </h2>
                <div className={styles["weekly-list"]}>
                  {data.daily.time.map((date, index) => {
                    const { Icon, label: dayLabel } = weatherInfo(
                      data.daily.weather_code[index],
                    );
                    const dayName =
                      index === 0
                        ? "Today"
                        : new Date(`${date}T12:00:00Z`).toLocaleDateString(
                            "en-IN",
                            { weekday: "short", timeZone: "UTC" },
                          );

                    return (
                      <div className={styles["weekly-row"]} key={date}>
                        <span className={styles["weekly-day"]}>{dayName}</span>
                        <Icon size={19} />
                        <span className={styles["weekly-condition"]}>
                          {dayLabel}
                        </span>
                        <strong>
                          {Math.round(data.daily.temperature_2m_max[index])}°
                        </strong>
                        <span className={styles["weekly-low"]}>
                          {Math.round(data.daily.temperature_2m_min[index])}°
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </aside>
          </div>
        )}

        {selectedForecast && !loading && (
          <section
            className={styles["timeline-panel"]}
            aria-labelledby="timeline-heading"
          >
            <div className={styles["timeline-heading"]}>
              <div>
                <h2 id="timeline-heading">Interactive weather timeline</h2>
                <p>Drag to preview the weather through the day</p>
              </div>
              <strong>
                {selectedForecast.time}
                <span>
                  {Math.round(selectedForecast.temperature)}° ·{" "}
                  {selectedForecast.label}
                </span>
              </strong>
            </div>
            <input
              className={styles["timeline-slider"]}
              type="range"
              min={0}
              max={hourlyForecast.length - 1}
              step={1}
              value={activeHourIndex}
              aria-label="Choose a forecast time"
              aria-valuetext={`${selectedForecast.time}: ${selectedForecast.label}, ${Math.round(selectedForecast.temperature)} degrees`}
              onChange={(event) =>
                setSelectedHourIndex(Number(event.currentTarget.value))
              }
            />
            <div className={styles["timeline-markers"]}>
              {hourlyForecast
                .filter(
                  (_, index) =>
                    index % 3 === 0 || index === hourlyForecast.length - 1,
                )
                .map((forecast) => (
                  <span key={forecast.localTime}>{forecast.time}</span>
                ))}
            </div>
          </section>
        )}

        <footer className={styles["weather-footer"]}>
          Weather data by <a href="https://open-meteo.com/">Open-Meteo</a>
        </footer>
      </div>
    </main>
  );
}