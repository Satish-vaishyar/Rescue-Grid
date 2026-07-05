import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { updateGeofenceSchema } from "@/lib/validators/geofence"
import { CHANNELS, emit } from "@/lib/pusher"
import { log } from "@/lib/activity"

export const GET = withAuth(async (_req, _ctx, params) => {
  const geofenceId = params?.id
  if (!geofenceId) return err("Missing geofence ID", 400)

  const geofence = await db.geofence.findUnique({
    where: { id: geofenceId },
    include: {
      incident: { select: { id: true, title: true } },
      triggerLogs: {
        take: 20,
        orderBy: { triggeredAt: "desc" },
        include: { unit: { select: { id: true, name: true, type: true } } },
      },
    },
  })

  if (!geofence) return err("Geofence not found", 404)
  return ok(geofence)
})

export const PATCH = withAuth(async (req, ctx, params) => {
  const geofenceId = params?.id
  if (!geofenceId) return err("Missing geofence ID", 400)

  const validated = await validateBody(req, updateGeofenceSchema)
  if ("error" in validated) return validated.error

  const geofence = await db.geofence.update({
    where: { id: geofenceId },
    data: {
      ...validated.data,
      expiresAt:
        typeof validated.data.expiresAt === "string"
          ? new Date(validated.data.expiresAt)
          : undefined,
    },
  })

  void log("GEOFENCE_UPDATED", "GEOFENCE", geofenceId, {
    userId: ctx.userId,
    metadata: validated.data as Record<string, unknown>,
  })

  await emit(CHANNELS.DASHBOARD, "geofence:updated", geofence)

  return ok(geofence)
})

export const DELETE = withAuth(async (_req, ctx, params) => {
  const geofenceId = params?.id
  if (!geofenceId) return err("Missing geofence ID", 400)

  await db.geofence.delete({ where: { id: geofenceId } })

  void log("GEOFENCE_DELETED", "GEOFENCE", geofenceId, {
    userId: ctx.userId,
  })

  await emit(CHANNELS.DASHBOARD, "geofence:updated", { id: geofenceId, deleted: true })

  return ok({ id: geofenceId })
})
