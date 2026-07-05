import { NotificationChannel, Role } from "@prisma/client"
import { withAuth } from "@/lib/auth-guard"
import { ok, err } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { db } from "@/lib/db"
import { escalateIncidentSchema } from "@/lib/validators/incident"
import { notify } from "@/lib/notifications"
import { log } from "@/lib/activity"
import { CHANNELS, emit } from "@/lib/pusher"

export const POST = withAuth(
  async (req, ctx, params) => {
    const incidentId = params?.id
    if (!incidentId) return err("Missing incident ID", 400)

    const validated = await validateBody(req, escalateIncidentSchema)
    if ("error" in validated) return validated.error

    const { severity, reason } = validated.data

    const incident = await db.incident.update({
      where: { id: incidentId },
      data: {
        severity,
      },
      include: {
        assignments: {
          where: { closedAt: null },
          include: { unit: { select: { name: true, driverPhone: true } } },
        },
      },
    })

    const phones = incident.assignments
      .map((assignment) => assignment.unit.driverPhone)
      .filter((phone): phone is string => Boolean(phone))

    if (phones.length > 0) {
      void notify({
        to: phones,
        channel: [NotificationChannel.SMS, NotificationChannel.WHATSAPP],
        incidentId,
        message: `ESCALATION: Incident ${incident.title} escalated to ${severity}.${
          reason ? ` Reason: ${reason}` : ""
        }`,
      }).catch(console.error)
    }

    void log("INCIDENT_ESCALATED", "INCIDENT", incidentId, {
      userId: ctx.userId,
      metadata: { severity, reason },
    })

    await Promise.all([
      emit(CHANNELS.DASHBOARD, "incident:updated", incident),
      emit(CHANNELS.incident(incidentId), "incident:updated", incident),
    ])

    return ok(incident)
  },
  [Role.SUPER_ADMIN, Role.OPERATOR, Role.AGENCY_NDRF, Role.AGENCY_POLICE, Role.AGENCY_FIRE]
)
