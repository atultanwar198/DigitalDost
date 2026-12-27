import {
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  type LucideIcon,
} from "lucide-react";

export type WeatherData = {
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

export type DayPart = "morning" | "day" | "evening" | "night";

export type WeatherImageKey =
  | "sunny"
  | "mostly-sunny"
  | "partly-cloudy"
  | "overcast"
  | "fog"
  | "dense-fog"
  | "light-drizzle"
  | "moderate-drizzle"
  | "heavy-drizzle"
  | "freezing-drizzle"
  | "light-rain"
  | "moderate-rain"
  | "heavy-rain"
  | "freezing-rain"
  | "snow"
  | "rain-showers"
  | "thunderstorm"
  | "hailstorm";

export type WeatherCardTheme = {
  /** CSS background gradient matching the reference card palette. */
  gradient: string;
  /** Soft colored card shadow matching the dominant hue. */
  shadow: string;
  /** Text contrast flavor ("light" uses white text with subtle shadow). */
  textTone: "light" | "light-strong";
  /**
   * "cutout" = standalone transparent sticker floating over & beyond card edges.
   * "scene"  = feathered right-side scene aligned tightly to the card right edge.
   */
  artMode: "cutout" | "scene";
  /** Subtle ambient overlay effect rendered on the card's clipped inner surface. */
  ambient?: "sun" | "rain" | "drizzle" | "snow" | "fog" | "storm" | "none";
  /** Fine-tuned pop-out artwork placement for each individual PNG illustration. */
  artOffset?: {
    right?: string;
    top?: string;
    bottom?: string;
    height?: string;
    maxWidth?: string;
  };
};

export type WeatherInfo = {
  Icon: LucideIcon;
  label: string;
  image: WeatherImageKey;
};

export const WEATHER_IMAGE_BASE_PATH = "/images/weather";

export const ALL_WEATHER_IMAGE_KEYS: WeatherImageKey[] = [
  "sunny",
  "mostly-sunny",
  "partly-cloudy",
  "overcast",
  "fog",
  "dense-fog",
  "light-drizzle",
  "moderate-drizzle",
  "heavy-drizzle",
  "freezing-drizzle",
  "light-rain",
  "moderate-rain",
  "heavy-rain",
  "freezing-rain",
  "snow",
  "rain-showers",
  "thunderstorm",
  "hailstorm",
];

export const WEATHER_CARD_THEMES: Record<WeatherImageKey, WeatherCardTheme> = {
  sunny: {
    gradient: "linear-gradient(128deg, #febe28 0%, #fb8b27 58%, #fa5c2c 100%)",
    shadow: "0 16px 34px -10px rgba(250, 98, 44, 0.42)",
    textTone: "light-strong",
    artMode: "cutout",
    ambient: "sun",
    artOffset: { right: "-6px", top: "-22px", height: "126%", maxWidth: "56%" },
  },
  "mostly-sunny": {
    gradient: "linear-gradient(130deg, #f6c55e 0%, #f5ac56 54%, #f28e4f 100%)",
    shadow: "0 16px 34px -10px rgba(242, 142, 79, 0.38)",
    textTone: "light-strong",
    artMode: "cutout",
    ambient: "sun",
    artOffset: { right: "4px", top: "-22px", height: "124%", maxWidth: "52%" },
  },
  "partly-cloudy": {
    gradient: "linear-gradient(135deg, #87c5e3 0%, #bcd4dd 52%, #ebad86 100%)",
    shadow: "0 16px 34px -10px rgba(122, 166, 198, 0.34)",
    textTone: "light-strong",
    artMode: "cutout",
    ambient: "none",
    artOffset: { right: "-10px", top: "-14px", height: "118%", maxWidth: "58%" },
  },
  overcast: {
    gradient: "linear-gradient(132deg, #a2b7c4 0%, #8ea4b5 54%, #768ca2 100%)",
    shadow: "0 16px 34px -10px rgba(96, 118, 138, 0.34)",
    textTone: "light",
    artMode: "cutout",
    ambient: "drizzle",
    artOffset: { right: "-6px", top: "-10px", height: "112%", maxWidth: "56%" },
  },
  fog: {
    gradient: "linear-gradient(125deg, #8ea7b5 0%, #a5b7bb 52%, #c9c8b4 100%)",
    shadow: "0 16px 34px -10px rgba(118, 136, 144, 0.32)",
    textTone: "light",
    artMode: "cutout",
    ambient: "fog",
    artOffset: { right: "-2px", bottom: "-14px", height: "116%", maxWidth: "54%" },
  },
  "dense-fog": {
    gradient: "linear-gradient(118deg, #697c8c 0%, #889aa8 48%, #bccbd3 100%)",
    shadow: "0 16px 34px -10px rgba(84, 102, 118, 0.36)",
    textTone: "light",
    artMode: "scene",
    ambient: "fog",
    artOffset: { right: "0px", top: "-24px", bottom: "-4px", height: "116%", maxWidth: "52%" },
  },
  "light-drizzle": {
    gradient: "linear-gradient(118deg, #d18a54 0%, #b5946d 48%, #6d9c9d 100%)",
    shadow: "0 16px 34px -10px rgba(145, 112, 82, 0.36)",
    textTone: "light-strong",
    artMode: "cutout",
    ambient: "drizzle",
    artOffset: { right: "2px", bottom: "-14px", height: "116%", maxWidth: "54%" },
  },
  "moderate-drizzle": {
    gradient: "linear-gradient(132deg, #3595a1 0%, #2d6f90 54%, #2c477e 100%)",
    shadow: "0 16px 34px -10px rgba(42, 74, 128, 0.44)",
    textTone: "light",
    artMode: "cutout",
    ambient: "rain",
    artOffset: { right: "-10px", top: "-20px", height: "126%", maxWidth: "56%" },
  },
  "heavy-drizzle": {
    gradient: "linear-gradient(132deg, #2b5a73 0%, #32647e 52%, #424a78 100%)",
    shadow: "0 16px 34px -10px rgba(46, 62, 102, 0.45)",
    textTone: "light",
    artMode: "cutout",
    ambient: "rain",
    artOffset: { right: "2px", top: "-16px", height: "122%", maxWidth: "52%" },
  },
  "freezing-drizzle": {
    gradient: "linear-gradient(125deg, #6e8fa6 0%, #7eb6c3 48%, #85c5d2 100%)",
    shadow: "0 16px 34px -10px rgba(96, 146, 168, 0.38)",
    textTone: "light-strong",
    artMode: "scene",
    ambient: "snow",
    artOffset: { right: "-10px", top: "-10px", bottom: "-20px", height: "116%", maxWidth: "56%" },
  },
  "light-rain": {
    gradient: "linear-gradient(130deg, #4b82a4 0%, #68aac4 52%, #82bdc7 100%)",
    shadow: "0 16px 34px -10px rgba(69, 125, 160, 0.38)",
    textTone: "light-strong",
    artMode: "scene",
    ambient: "rain",
    artOffset: { right: "0px", top: "-14px", bottom: "-14px", height: "115%", maxWidth: "54%" },
  },
  "moderate-rain": {
    gradient: "linear-gradient(130deg, #304558 0%, #3f586b 55%, #516b7f 100%)",
    shadow: "0 16px 34px -10px rgba(42, 60, 76, 0.46)",
    textTone: "light",
    artMode: "scene",
    ambient: "rain",
    artOffset: { right: "-10px", top: "-24px", bottom: "-24px", height: "126%", maxWidth: "56%" },
  },
  "heavy-rain": {
    gradient: "linear-gradient(130deg, #283756 0%, #374f6e 52%, #50466e 100%)",
    shadow: "0 16px 34px -10px rgba(40, 48, 86, 0.48)",
    textTone: "light",
    artMode: "scene",
    ambient: "rain",
    artOffset: { right: "-8px", top: "-22px", bottom: "-20px", height: "124%", maxWidth: "58%" },
  },
  "freezing-rain": {
    gradient: "linear-gradient(125deg, #addce9 0%, #86c3d7 46%, #4579a4 100%)",
    shadow: "0 16px 34px -10px rgba(74, 130, 170, 0.38)",
    textTone: "light-strong",
    artMode: "scene",
    ambient: "snow",
    artOffset: { right: "-4px", top: "-10px", bottom: "-12px", height: "112%", maxWidth: "58%" },
  },
  snow: {
    gradient: "linear-gradient(128deg, #a4bade 0%, #b5c3e3 50%, #b9bce0 100%)",
    shadow: "0 16px 34px -10px rgba(132, 148, 198, 0.36)",
    textTone: "light-strong",
    artMode: "scene",
    ambient: "snow",
    artOffset: { right: "-8px", top: "-4px", bottom: "-20px", height: "112%", maxWidth: "58%" },
  },
  "rain-showers": {
    gradient: "linear-gradient(120deg, #f7c75b 0%, #c9a76e 44%, #528b9a 100%)",
    shadow: "0 16px 34px -10px rgba(114, 134, 122, 0.38)",
    textTone: "light-strong",
    artMode: "scene",
    ambient: "drizzle",
    artOffset: { right: "-8px", top: "-20px", bottom: "-18px", height: "122%", maxWidth: "56%" },
  },
  thunderstorm: {
    gradient: "linear-gradient(132deg, #273256 0%, #2f3b68 54%, #1a213d 100%)",
    shadow: "0 16px 36px -10px rgba(24, 30, 60, 0.52)",
    textTone: "light",
    artMode: "cutout",
    ambient: "storm",
    artOffset: { right: "-4px", top: "-14px", height: "116%", maxWidth: "54%" },
  },
  hailstorm: {
    gradient: "linear-gradient(132deg, #4b7499 0%, #3d6082 54%, #2b4564 100%)",
    shadow: "0 16px 34px -10px rgba(42, 68, 98, 0.45)",
    textTone: "light",
    artMode: "cutout",
    ambient: "snow",
    artOffset: { right: "-4px", top: "-12px", height: "114%", maxWidth: "54%" },
  },
};

export function weatherInfo(code: number): WeatherInfo {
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
      return { Icon: CloudRain, label: "Light drizzle", image: "light-drizzle" };
    case 53:
      return {
        Icon: CloudRain,
        label: "Moderate drizzle",
        image: "moderate-drizzle",
      };
    case 55:
      return { Icon: CloudRain, label: "Heavy drizzle", image: "heavy-drizzle" };
    case 56:
    case 57:
      return {
        Icon: CloudRain,
        label: "Freezing drizzle",
        image: "freezing-drizzle",
      };
    case 61:
      return { Icon: CloudRain, label: "Light rain", image: "light-rain" };
    case 63:
      return {
        Icon: CloudRain,
        label: "Moderate rain",
        image: "moderate-rain",
      };
    case 65:
      return { Icon: CloudRain, label: "Heavy rain", image: "heavy-rain" };
    case 66:
    case 67:
      return {
        Icon: CloudRain,
        label: "Freezing rain",
        image: "freezing-rain",
      };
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

export function getWeatherImageSrc(
  image: WeatherImageKey,
  basePath: string = WEATHER_IMAGE_BASE_PATH,
) {
  return `${basePath.replace(/\/$/, "")}/${image}.png`;
}

export function getDayPart(localTime?: string): DayPart {
  const hour = localTime ? Number(localTime.slice(11, 13)) : 12;

  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 16) return "day";
  if (hour >= 16 && hour < 20) return "evening";

  return "night";
}

export function formatLocalHour(localTime: string) {
  const hour = Number(localTime.slice(11, 13));
  return `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;
}

export function formatCardDate(localTime?: string, locale = "en-IN") {
  if (!localTime) {
    return new Date().toLocaleDateString(locale, {
      month: "long",
      day: "2-digit",
    });
  }

  const datePart = localTime.slice(0, 10);
  const parsed = new Date(`${datePart}T12:00:00Z`);

  if (Number.isNaN(parsed.getTime())) {
    return datePart;
  }

  return parsed.toLocaleDateString(locale, {
    month: "long",
    day: "2-digit",
    timeZone: "UTC",
  });
}

// Fetch the city name from latitude and longitude.
export async function getLocationName(
  latitude: number,
  longitude: number,
): Promise<string> {
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: "en",
    });

    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`,
    );

    if (!response.ok) return "Current location";

    const result: {
      city?: string;
      locality?: string;
      principalSubdivision?: string;
    } = await response.json();

    return (
      result.city ||
      result.locality ||
      result.principalSubdivision ||
      "Current location"
    );
  } catch {
    return "Current location";
  }
}

// Fetch current, hourly and daily weather.
export async function getWeather(
  latitude: number,
  longitude: number,
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    hourly: "temperature_2m,weather_code",
    timezone: "auto",
    forecast_days: "7",
  });

  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?${params}`,
  );

  if (!response.ok) {
    throw new Error("Unable to load weather.");
  }

  return response.json();
}

// Get the user's location and load weather and city name.
export async function getCurrentLocationWeather(): Promise<{
  weather: WeatherData;
  locationName: string;
}> {
  if (!navigator.geolocation) {
    throw new Error("Geolocation is not supported by your browser.");
  }

  const position = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 60000,
    });
  });

  const { latitude, longitude } = position.coords;

  const [weather, locationName] = await Promise.all([
    getWeather(latitude, longitude),
    getLocationName(latitude, longitude),
  ]);

  return { weather, locationName };
}

export function getLocationErrorMessage(err: unknown) {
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
