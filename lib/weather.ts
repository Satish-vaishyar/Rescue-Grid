import { db } from "@/lib/db"

interface CurrentWeather {
  temperature: number | null
  condition: string | null
  rainfall: number | null
  humidity: number | null
  windSpeed: number | null
}

export async function fetchCurrentWeather(latitude: number, longitude: number): Promise<CurrentWeather> {
  const apiKey = process.env.OPENWEATHER_API_KEY
  if (!apiKey) {
    return {
      temperature: null,
      condition: null,
      rainfall: null,
      humidity: null,
      windSpeed: null,
    }
  }

  const url = new URL("https://api.openweathermap.org/data/2.5/weather")
  url.searchParams.set("lat", String(latitude))
  url.searchParams.set("lon", String(longitude))
  url.searchParams.set("appid", apiKey)
  url.searchParams.set("units", "metric")

  const res = await fetch(url.toString())
  if (!res.ok) {
    return {
      temperature: null,
      condition: null,
      rainfall: null,
      humidity: null,
      windSpeed: null,
    }
  }

  const json = (await res.json()) as {
    main?: { temp?: number; humidity?: number }
    weather?: Array<{ main?: string; description?: string }>
    rain?: { "1h"?: number }
    wind?: { speed?: number }
  }

  return {
    temperature: json.main?.temp ?? null,
    condition: json.weather?.[0]?.description ?? json.weather?.[0]?.main ?? null,
    rainfall: json.rain?.["1h"] ?? 0,
    humidity: json.main?.humidity ?? null,
    windSpeed: json.wind?.speed ?? null,
  }
}

function computeFloodRisk(rainfall: number | null): string {
  if (rainfall === null) return "unknown"
  if (rainfall >= 20) return "high"
  if (rainfall >= 8) return "medium"
  return "low"
}

export async function createWeatherSnapshot(incidentId: string, latitude: number, longitude: number) {
  const weather = await fetchCurrentWeather(latitude, longitude)
  return db.weatherSnapshot.create({
    data: {
      incidentId,
      temperature: weather.temperature,
      condition: weather.condition,
      rainfall: weather.rainfall,
      floodRisk: computeFloodRisk(weather.rainfall),
      humidity: weather.humidity,
      windSpeed: weather.windSpeed,
    },
  })
}
