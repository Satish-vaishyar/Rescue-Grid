import { NotificationChannel, Role, UnitStatus } from "@prisma/client"
import { withAuth } from "@/lib/auth-guard"
import { validateBody } from "@/lib/validate"
import { ok, err } from "@/lib/api-response"
import { db } from "@/lib/db"
import { emit, CHANNELS } from "@/lib/pusher"
import { log } from "@/lib/activity"
import { notify } from "@/lib/notifications"
import { assignIncidentSchema } from "@/lib/validators/incident"

export const POST = withAuth(
  async (req, ctx, params) => {
    const incidentId = params?.id
    if (!incidentId) return err("Missing incident ID", 400)

    const validated = await validateBody(req, assignIncidentSchema)
    if ("error" in validated) return validated.error

    const { unitId, etaMinutes, notes } = validated.data

    const incident = await db.incident.findUnique({
      where: { id: incidentId },
      select: { id: true, title: true, latitude: true, longitude: true, address: true },
    })

    if (!incident) return err("Incident not found", 404)

    const unit = await db.unit.findUnique({
      where: { id: unitId },
      select: { id: true, name: true, status: true, driverPhone: true, driverName: true },
    })

    if (!unit) return err("Unit not found", 404)
    if (unit.status === UnitStatus.OFFLINE) return err("Unit is offline", 409)

    const [assignment] = await db.$transaction([
      db.incidentAssignment.create({
        data: {
          incidentId,
          unitId,
          userId: ctx.userId,
          etaMinutes,
          notes,
        },
      }),
      db.unit.update({
        where: { id: unitId },
        data: { status: UnitStatus.DISPATCHED },
      }),
      db.incident.update({
        where: { id: incidentId },
        data: { status: "DISPATCHED" },
      }),
    ])

    if (unit.driverPhone) {
      void notify({
        to: unit.driverPhone,
        channel: [NotificationChannel.SMS, NotificationChannel.WHATSAPP],
        message: `DISPATCH: ${unit.name} assigned to incident ${incident.title} at ${
          incident.address ?? `${incident.latitude},${incident.longitude}`
        }. ETA: ${etaMinutes ?? "ASAP"} min.`,
        incidentId,
      }).catch(console.error)
    }

    void log("UNIT_ASSIGNED", "INCIDENT", incidentId, {
      userId: ctx.userId,
      metadata: { unitId, unitName: unit.name, etaMinutes },
    })

    const eventPayload = {
      incidentId,
      unitId,
      unitName: unit.name,
      driverName: unit.driverName,
      etaMinutes,
      assignedAt: assignment.assignedAt,
    }

    await Promise.all([
      emit(CHANNELS.DASHBOARD, "incident:assigned", eventPayload),
      emit(CHANNELS.incident(incidentId), "incident:assigned", eventPayload),
      emit(CHANNELS.unit(unitId), "incident:assigned", eventPayload),
    ])

    return ok(assignment, 201)
  },
  [
    Role.SUPER_ADMIN,
    Role.OPERATOR,
    Role.AGENCY_NDRF,
    Role.AGENCY_AMBULANCE,
    Role.AGENCY_POLICE,
    Role.AGENCY_FIRE,
  ]
)
