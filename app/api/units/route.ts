import { Prisma } from "@prisma/client"
import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { ok, paginated } from "@/lib/api-response"
import { validateBody, validateQuery } from "@/lib/validate"
import { createUnitSchema, listUnitsSchema } from "@/lib/validators/unit"
import { haversineKm } from "@/lib/haversine"
import { CHANNELS, emit } from "@/lib/pusher"
import { log } from "@/lib/activity"

export const GET = withAuth(async (req) => {
  const validated = validateQuery(req, listUnitsSchema)
  if ("error" in validated) return validated.error

  const { status, type, agencyId, search, incidentLat, incidentLng, page, limit } = validated.data

  const where: Prisma.UnitWhereInput = {
    isActive: true,
    ...(status ? { status } : {}),
    ...(type ? { type } : {}),
    ...(agencyId ? { agencyId } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { driverName: { contains: search, mode: "insensitive" } },
            { vehicleNumber: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  }

  const [units, total] = await Promise.all([
    db.unit.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        agency: { select: { id: true, name: true, type: true } },
        assignments: {
          where: { closedAt: null },
          include: { incident: { select: { id: true, title: true, severity: true, status: true } } },
          orderBy: { assignedAt: "desc" },
          take: 1,
        },
      },
    }),
    db.unit.count({ where }),
  ])

  const data =
    typeof incidentLat === "number" && typeof incidentLng === "number"
      ? units.map((unit) => ({
          ...unit,
          distanceKm:
            unit.latitude !== null && unit.longitude !== null
              ? haversineKm(incidentLat, incidentLng, unit.latitude, unit.longitude)
              : null,
        }))
      : units

  return paginated(data, total, page, limit)
})

export const POST = withAuth(async (req, ctx) => {
  const validated = await validateBody(req, createUnitSchema)
  if ("error" in validated) return validated.error

  const unit = await db.unit.create({
    data: {
      ...validated.data,
      status: validated.data.status ?? "AVAILABLE",
      isActive: true,
    },
  })

  void log("UNIT_CREATED", "UNIT", unit.id, {
    userId: ctx.userId,
    metadata: { type: unit.type, agencyId: unit.agencyId },
  })

  await emit(CHANNELS.DASHBOARD, "unit:updated", unit)

  return ok(unit, 201)
})
