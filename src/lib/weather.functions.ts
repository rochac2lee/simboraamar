import { createServerFn } from "@tanstack/react-start";
import { getWeddingContent } from "@/server/content";

type WeatherResult = {
  available: true;
  temperature: number;
  condition: string;
  humidity: number;
} | {
  available: false;
};

const WMO_LABELS: Record<number, string> = {
  0: "Céu limpo",
  1: "Predominantemente limpo",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Névoa",
  48: "Névoa com geada",
  51: "Garoa leve",
  53: "Garoa moderada",
  55: "Garoa forte",
  56: "Garoa congelante leve",
  57: "Garoa congelante forte",
  61: "Chuva fraca",
  63: "Chuva moderada",
  65: "Chuva forte",
  66: "Chuva congelante leve",
  67: "Chuva congelante forte",
  71: "Neve fraca",
  73: "Neve moderada",
  75: "Neve forte",
  77: "Grãos de neve",
  80: "Pancadas de chuva",
  81: "Pancadas de chuva moderadas",
  82: "Pancadas de chuva fortes",
  85: "Pancadas de neve",
  86: "Pancadas de neve fortes",
  95: "Tempestade",
  96: "Tempestade com granizo",
  99: "Tempestade com granizo forte",
};

function wmoLabel(code: number) {
  return WMO_LABELS[code] ?? "Clima agradável";
}

async function fetchOpenMeteoWeather(lat: number, lng: number): Promise<WeatherResult | null> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lng));
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,weather_code");
  url.searchParams.set("timezone", "America/Sao_Paulo");

  const response = await fetch(url);
  if (!response.ok) return null;

  const data = await response.json() as {
    current?: {
      temperature_2m?: number;
      relative_humidity_2m?: number;
      weather_code?: number;
    };
  };

  const current = data.current;
  if (!current || current.temperature_2m == null) return null;

  return {
    available: true,
    temperature: Math.round(current.temperature_2m),
    condition: wmoLabel(current.weather_code ?? 0),
    humidity: Math.round(current.relative_humidity_2m ?? 0),
  };
}

async function fetchGoogleWeather(lat: number, lng: number, apiKey: string): Promise<WeatherResult | null> {
  const url = new URL("https://weather.googleapis.com/v1/currentConditions:lookup");
  url.searchParams.set("key", apiKey);
  url.searchParams.set("location.latitude", String(lat));
  url.searchParams.set("location.longitude", String(lng));
  url.searchParams.set("languageCode", "pt-BR");

  const response = await fetch(url);
  if (!response.ok) return null;

  const data = await response.json() as {
    temperature?: { degrees?: number };
    weatherCondition?: { description?: { text?: string } };
    relativeHumidity?: number;
  };

  return {
    available: true,
    temperature: Math.round(data.temperature?.degrees ?? 0),
    condition: data.weatherCondition?.description?.text ?? "Clima agradável",
    humidity: Math.round(data.relativeHumidity ?? 0),
  };
}

export const getWeddingWeather = createServerFn({ method: "GET" }).handler(async () => {
  const content = await getWeddingContent(true);
  const lat = content?.settings.ceremony.lat ?? -25.4284;
  const lng = content?.settings.ceremony.lng ?? -49.2733;
  const mapsKey = process.env["GOOGLE_MAPS_API_KEY"]?.trim();

  const openMeteo = await fetchOpenMeteoWeather(lat, lng);
  if (openMeteo) return openMeteo;

  if (mapsKey) {
    const google = await fetchGoogleWeather(lat, lng, mapsKey);
    if (google) return google;
  }

  return { available: false as const };
});
