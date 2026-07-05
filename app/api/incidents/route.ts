import { IncidentStatus, Prisma, Role } from "@prisma/client"
import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { ok, paginated } from "@/lib/api-response"
import { validateBody, validateQuery } from "@/lib/validate"
import { createIncidentSchema, listIncidentsSchema } from "@/lib/validators/incident"
import { createWeatherSnapshot } from "@/lib/weather"
import { log } from "@/lib/activity"
import { CHANNELS, emit } from "@/lib/pusher"

export const GET = withAuth(async (req, ctx) => {
  const validated = validateQuery(req, listIncidentsSchema)
  if ("error" in validated) return validated.error

  const { status, severity, type, page, limit, search } = validated.data

  const where: Prisma.IncidentWhereInput = {
    deletedAt: null,
    ...(status ? { status } : {}),
    ...(severity ? { severity } : {}),
    ...(type ? { type } : {}),
    ...(ctx.role !== Role.SUPER_ADMIN && ctx.role !== Role.OPERATOR && ctx.agencyId
      ? {
          assignments: {
            some: {
              unit: {
                agencyId: ctx.agencyId,
              },
            },
          },
        }
      : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { address: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  }

  const [incidents, total] = await Promise.all([
    db.incident.findMany({
      where,
      orderBy: [{ severity: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
      include: {
        reportedBy: { select: { id: true, name: true, avatarUrl: true } },
        assignments: {
          include: { unit: { select: { id: true, name: true, type: true } } },
          orderBy: { assignedAt: "desc" },
          take: 1,
        },
        _count: { select: { geofences: true, notifications: true } },
      },
    }),
    db.incident.count({ where }),
  ])

  return paginated(incidents, total, page, limit)
})

export const POST = withAuth(async (req, ctx) => {
  const validated = await validateBody(req, createIncidentSchema)
  if ("error" in validated) return validated.error

  const body = validated.data

  const incident = await db.incident.create({
    data: {
      ...body,
      reportedById: ctx.userId,
      status: IncidentStatus.REPORTED,
    },
  })

  void createWeatherSnapshot(incident.id, body.latitude, body.longitude).catch(console.error)

  void log("INCIDENT_CREATED", "INCIDENT", incident.id, {
    userId: ctx.userId,
    metadata: { type: body.type, severity: body.severity },
  })

  await emit(CHANNELS.DASHBOARD, "incident:created", {
    id: incident.id,
    title: incident.title,
    type: incident.type,
    severity: incident.severity,
    latitude: incident.latitude,
    longitude: incident.longitude,
    createdAt: incident.createdAt,
  })

  return ok(incident, 201)
})
