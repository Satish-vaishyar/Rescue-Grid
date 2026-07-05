import { Role } from "@prisma/client"
import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { updateIncidentSchema } from "@/lib/validators/incident"
import { CHANNELS, emit } from "@/lib/pusher"
import { log } from "@/lib/activity"

export const GET = withAuth(async (_req, _ctx, params) => {
  const incidentId = params?.id
  if (!incidentId) return err("Missing incident ID", 400)

  const incident = await db.incident.findFirst({
    where: { id: incidentId, deletedAt: null },
    include: {
      reportedBy: { select: { id: true, name: true, avatarUrl: true } },
      assignments: {
        include: {
          unit: { select: { id: true, name: true, type: true, status: true } },
          user: { select: { id: true, name: true } },
        },
        orderBy: { assignedAt: "desc" },
      },
      geofences: true,
      notifications: { orderBy: { createdAt: "desc" }, take: 20 },
      activityLogs: { orderBy: { createdAt: "desc" }, take: 50 },
      weatherSnapshots: { orderBy: { recordedAt: "desc" }, take: 1 },
      report: true,
    },
  })

  if (!incident) return err("Incident not found", 404)
  return ok(incident)
})

export const PATCH = withAuth(async (req, ctx, params) => {
  const incidentId = params?.id
  if (!incidentId) return err("Missing incident ID", 400)

  const validated = await validateBody(req, updateIncidentSchema)
  if ("error" in validated) return validated.error

  const incident = await db.incident.update({
    where: { id: incidentId },
    data: validated.data,
  })

  void log("INCIDENT_UPDATED", "INCIDENT", incident.id, {
    userId: ctx.userId,
    metadata: validated.data as Record<string, unknown>,
  })

  await Promise.all([
    emit(CHANNELS.DASHBOARD, "incident:updated", incident),
    emit(CHANNELS.incident(incident.id), "incident:updated", incident),
  ])

  return ok(incident)
})

export const DELETE = withAuth(
  async (_req, ctx, params) => {
    const incidentId = params?.id
    if (!incidentId) return err("Missing incident ID", 400)

    const incident = await db.incident.update({
      where: { id: incidentId },
      data: { deletedAt: new Date() },
    })

    void log("INCIDENT_DELETED", "INCIDENT", incident.id, {
      userId: ctx.userId,
    })

    await emit(CHANNELS.DASHBOARD, "incident:updated", {
      id: incident.id,
      deletedAt: incident.deletedAt,
    })

    return ok({ id: incident.id })
  },
  [Role.SUPER_ADMIN, Role.OPERATOR]
)
