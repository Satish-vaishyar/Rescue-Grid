import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { unitLocationSchema } from "@/lib/validators/unit"
import { CHANNELS, emit } from "@/lib/pusher"
import { log } from "@/lib/activity"
import { NotificationChannel } from "@prisma/client"
import { notify } from "@/lib/notifications"

function distanceMeters(aLat: number, aLng: number, bLat: number, bLng: number) {
  const rad = Math.PI / 180
  const dLat = (bLat - aLat) * rad
  const dLng = (bLng - aLng) * rad
  const lat1 = aLat * rad
  const lat2 = bLat * rad
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  return 2 * 6371000 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

export const POST = withAuth(async (req, ctx, params) => {
  const unitId = params?.id
  if (!unitId) return err("Missing unit ID", 400)

  const validated = await validateBody(req, unitLocationSchema)
  if ("error" in validated) return validated.error

  const body = validated.data

  const [unit] = await db.$transaction([
    db.unit.update({
      where: { id: unitId },
      data: {
        latitude: body.latitude,
        longitude: body.longitude,
      },
    }),
    db.unitLocation.create({
      data: {
        unitId,
        latitude: body.latitude,
        longitude: body.longitude,
        speed: body.speed,
        heading: body.heading,
        accuracy: body.accuracy,
      },
    }),
  ])

  const geofences = await db.geofence.findMany({
    where: {
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    include: {
      incident: { select: { id: true, title: true } },
    },
  })

  for (const geofence of geofences) {
    const dist = distanceMeters(body.latitude, body.longitude, geofence.centerLat, geofence.centerLng)
    const inside = dist <= geofence.radiusMeters

    const shouldTrigger =
      (geofence.trigger === "ENTER" && inside) ||
      (geofence.trigger === "EXIT" && !inside) ||
      (geofence.trigger === "DWELL" && inside)

    if (!shouldTrigger) continue

    const trigger = await db.geofenceTriggerLog.create({
      data: {
        geofenceId: geofence.id,
        unitId,
        incidentId: geofence.incidentId,
        direction: geofence.trigger,
        distanceMeters: dist,
        metadata: {
          unitName: unit.name,
          geofenceLabel: geofence.label,
        },
      },
    })

    if (geofence.incidentId) {
      void notify({
        to: unit.driverPhone ?? "+910000000000",
        channel: [NotificationChannel.SMS],
        incidentId: geofence.incidentId,
        message: `Geofence ${geofence.label} triggered by ${unit.name}`,
      }).catch(console.error)
    }

    await emit(CHANNELS.DASHBOARD, "geofence:triggered", {
      geofenceId: geofence.id,
      label: geofence.label,
      unitId,
      unitName: unit.name,
      triggerId: trigger.id,
    })
  }

  void log("UNIT_LOCATION_UPDATED", "UNIT", unitId, {
    userId: ctx.userId,
    metadata: body as Record<string, unknown>,
  })

  await Promise.all([
    emit(CHANNELS.DASHBOARD, "unit:location", {
      id: unit.id,
      latitude: body.latitude,
      longitude: body.longitude,
      speed: body.speed,
      heading: body.heading,
      updatedAt: new Date(),
    }),
    emit(CHANNELS.unit(unit.id), "unit:location", {
      id: unit.id,
      latitude: body.latitude,
      longitude: body.longitude,
      speed: body.speed,
      heading: body.heading,
      updatedAt: new Date(),
    }),
  ])

  return ok({ id: unit.id, latitude: body.latitude, longitude: body.longitude })
})
