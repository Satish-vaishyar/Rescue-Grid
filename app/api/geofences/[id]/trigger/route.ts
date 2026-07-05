import { NotificationChannel } from "@prisma/client"
import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { triggerGeofenceSchema } from "@/lib/validators/geofence"
import { notify } from "@/lib/notifications"
import { CHANNELS, emit } from "@/lib/pusher"
import { log } from "@/lib/activity"

export const POST = withAuth(async (req, ctx, params) => {
  const geofenceId = params?.id
  if (!geofenceId) return err("Missing geofence ID", 400)

  const validated = await validateBody(req, triggerGeofenceSchema)
  if ("error" in validated) return validated.error

  const body = validated.data

  const geofence = await db.geofence.findUnique({
    where: { id: geofenceId },
    include: {
      incident: { select: { id: true, title: true } },
    },
  })

  if (!geofence) return err("Geofence not found", 404)

  const unit = await db.unit.findUnique({
    where: { id: body.unitId },
    select: { id: true, name: true, driverPhone: true },
  })

  if (!unit) return err("Unit not found", 404)

  const triggerLog = await db.geofenceTriggerLog.create({
    data: {
      geofenceId,
      unitId: body.unitId,
      incidentId: body.incidentId ?? geofence.incidentId ?? undefined,
      direction: body.direction,
      distanceMeters: body.distanceMeters,
      metadata: {
        geofenceLabel: geofence.label,
      },
    },
  })

  if (unit.driverPhone) {
    void notify({
      to: unit.driverPhone,
      channel: NotificationChannel.SMS,
      incidentId: geofence.incidentId ?? undefined,
      message: `Geofence ${geofence.label} triggered by ${unit.name}`,
    }).catch(console.error)
  }

  void log("GEOFENCE_TRIGGERED", "GEOFENCE", geofenceId, {
    userId: ctx.userId,
    incidentId: geofence.incidentId ?? undefined,
    metadata: {
      unitId: unit.id,
      unitName: unit.name,
      direction: body.direction,
    },
  })

  await emit(CHANNELS.DASHBOARD, "geofence:triggered", {
    geofenceId,
    label: geofence.label,
    unitId: unit.id,
    unitName: unit.name,
    triggerId: triggerLog.id,
  })

  return ok(triggerLog, 201)
})
