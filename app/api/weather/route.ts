import { withAuth } from "@/lib/auth-guard"
import { ok } from "@/lib/api-response"
import { fetchCurrentWeather } from "@/lib/weather"

export const GET = withAuth(async (req) => {
  const { searchParams } = new URL(req.url)
  const lat = Number(searchParams.get("lat"))
  const lng = Number(searchParams.get("lng"))

  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    const weather = await fetchCurrentWeather(lat, lng)
    return ok(weather)
  }

  const weather = await fetchCurrentWeather(28.6139, 77.209)
  return ok(weather)
})
