const EARTH_RADIUS_KM = 6371

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180
}

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const dLat = toRadians(bLat - aLat)
  const dLng = toRadians(bLng - aLng)

  const lat1 = toRadians(aLat)
  const lat2 = toRadians(bLat)

  const sinDLat = Math.sin(dLat / 2)
  const sinDLng = Math.sin(dLng / 2)

  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))

  return EARTH_RADIUS_KM * c
}
