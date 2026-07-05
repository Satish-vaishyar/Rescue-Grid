import { IncidentStatus, Role } from "@prisma/client"
import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { closeIncidentSchema } from "@/lib/validators/incident"
import { log } from "@/lib/activity"
import { CHANNELS, emit } from "@/lib/pusher"

export const POST = withAuth(
  async (req, ctx, params) => {
    const incidentId = params?.id
    if (!incidentId) return err("Missing incident ID", 400)

    const validated = await validateBody(req, closeIncidentSchema)
    if ("error" in validated) return validated.error

    const { summary, responseTimeMinutes, delayCauses } = validated.data

    const [incident, report] = await db.$transaction([
      db.incident.update({
        where: { id: incidentId },
        data: {
          status: IncidentStatus.CLOSED,
        },
      }),
      db.incidentReport.upsert({
        where: { incidentId },
        create: {
          incidentId,
          summary,
          responseTimeMinutes,
          delayCauses,
          pdfUrl: `/reports/${incidentId}.pdf`,
        },
        update: {
          summary,
          responseTimeMinutes,
          delayCauses,
        },
      }),
      db.incidentAssignment.updateMany({
        where: {
          incidentId,
          closedAt: null,
        },
        data: {
          closedAt: new Date(),
        },
      }),
    ])

    void log("INCIDENT_CLOSED", "INCIDENT", incidentId, {
      userId: ctx.userId,
      metadata: { responseTimeMinutes, delayCauses },
    })

    await Promise.all([
      emit(CHANNELS.DASHBOARD, "incident:updated", incident),
      emit(CHANNELS.incident(incidentId), "incident:updated", incident),
    ])

    return ok({ incident, report })
  },
  [Role.SUPER_ADMIN, Role.OPERATOR, Role.AGENCY_NDRF, Role.AGENCY_POLICE, Role.AGENCY_FIRE]
)
