import { NotificationChannel, SOSStatus } from "@prisma/client"
import { randomUUID } from "crypto"
import { withPublic } from "@/lib/auth-guard"
import { ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { db } from "@/lib/db"
import { emit, CHANNELS } from "@/lib/pusher"
import { notify } from "@/lib/notifications"
import { findNearby } from "@/lib/mappls"
import { sosTriggerSchema } from "@/lib/validators/sos"

export const POST = withPublic(async (req) => {
  const validated = await validateBody(req, sosTriggerSchema)
  if ("error" in validated) return validated.error

  const { latitude, longitude, triggerType, userId, contactPhones } = validated.data

  const trackingToken = randomUUID()
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  const trackingUrl = `${appUrl}/citizen/track/${trackingToken}`

  const sosEvent = await db.sOSEvent.create({
    data: {
      userId,
      triggerType,
      status: SOSStatus.ACTIVE,
      latitude,
      longitude,
      trackingToken,
    },
  })

  await db.sOSLocation.create({
    data: {
      sosEventId: sosEvent.id,
      latitude,
      longitude,
    },
  })

  if (contactPhones && contactPhones.length > 0) {
    void notify({
      to: contactPhones,
      channel: [NotificationChannel.SMS, NotificationChannel.WHATSAPP],
      message: `SOS ALERT: Your contact needs help now. Live location: ${trackingUrl}`,
      sosEventId: sosEvent.id,
    }).catch(console.error)
  }

  const nearbyPolice = await findNearby(latitude, longitude, "police_station", 5000)
  const policeStation = nearbyPolice[0]

  if (policeStation?.phone) {
    void notify({
      to: policeStation.phone,
      channel: NotificationChannel.VOICE,
      message: `Emergency SOS alert. Coordinates ${latitude.toFixed(4)}, ${longitude.toFixed(4)}. Live tracking: ${trackingUrl}`,
      twiml: `<Response><Say voice="alice">Emergency SOS alert. Immediate assistance needed near ${policeStation.name}. Coordinates ${latitude.toFixed(
        4
      )} latitude and ${longitude.toFixed(4)} longitude.</Say></Response>`,
      sosEventId: sosEvent.id,
    }).catch(console.error)
  }

  await db.sOSEvent.update({
    where: { id: sosEvent.id },
    data: {
      policeNotified: Boolean(policeStation),
      contactsNotified: contactPhones?.length ?? 0,
    },
  })

  await db.geofence.create({
    data: {
      label: `SOS Safety Zone - ${sosEvent.id.slice(0, 8)}`,
      type: "SAFE_ZONE",
      centerLat: latitude,
      centerLng: longitude,
      radiusMeters: 200,
      trigger: "EXIT",
      severity: "CRITICAL",
      expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000),
    },
  })

  await emit(CHANNELS.DASHBOARD, "sos:triggered", {
    sosEventId: sosEvent.id,
    trackingToken,
    latitude,
    longitude,
    triggeredAt: sosEvent.createdAt,
    contactsNotified: contactPhones?.length ?? 0,
    policeStation: policeStation
      ? {
          name: policeStation.name,
          distance: policeStation.distanceKm,
        }
      : null,
  })

  return ok(
    {
      sosEventId: sosEvent.id,
      trackingToken,
      trackingUrl,
      contactsNotified: contactPhones?.length ?? 0,
      policeStation: policeStation ?? null,
    },
    201
  )
})
