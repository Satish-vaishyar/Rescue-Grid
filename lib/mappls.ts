export interface NearbyPlace {
  name: string
  phone?: string
  latitude: number
  longitude: number
  distanceKm: number
}

export async function findNearby(
  latitude: number,
  longitude: number,
  category: string,
  radiusMeters: number
): Promise<NearbyPlace[]> {
  const apiKey = process.env.MAPPLS_API_KEY

  if (!apiKey) {
    return []
  }

  const url = new URL("https://atlas.mappls.com/api/places/nearby/json")
  url.searchParams.set("keywords", category)
  url.searchParams.set("refLocation", `${latitude},${longitude}`)
  url.searchParams.set("radius", String(radiusMeters))

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  })

  if (!res.ok) {
    return []
  }

  const json = (await res.json()) as {
    suggestedLocations?: Array<{
      placeName: string
      phoneNo?: string
      latitude: number
      longitude: number
      distance?: number
    }>
  }

  return (json.suggestedLocations ?? []).map((item) => ({
    name: item.placeName,
    phone: item.phoneNo,
    latitude: item.latitude,
    longitude: item.longitude,
    distanceKm: Number(item.distance ?? 0),
  }))
}
