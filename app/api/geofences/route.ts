import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { createGeofenceSchema } from "@/lib/validators/geofence"
import { CHANNELS, emit } from "@/lib/pusher"
import { log } from "@/lib/activity"

export const GET = withAuth(async () => {
  const geofences = await db.geofence.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      incident: { select: { id: true, title: true, severity: true } },
      _count: { select: { triggerLogs: true } },
    },
  })

  return ok(geofences)
})

export const POST = withAuth(async (req, ctx) => {
  const validated = await validateBody(req, createGeofenceSchema)
  if ("error" in validated) return validated.error

  const body = validated.data
  const geofence = await db.geofence.create({
    data: {
      ...body,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined,
      createdById: ctx.userId,
    },
  })

  void log("GEOFENCE_CREATED", "GEOFENCE", geofence.id, {
    userId: ctx.userId,
    incidentId: geofence.incidentId ?? undefined,
    metadata: {
      type: geofence.type,
      trigger: geofence.trigger,
      radiusMeters: geofence.radiusMeters,
    },
  })

  await emit(CHANNELS.DASHBOARD, "geofence:updated", geofence)

  return ok(geofence, 201)
})
