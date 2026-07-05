import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { updateUnitSchema } from "@/lib/validators/unit"
import { CHANNELS, emit } from "@/lib/pusher"
import { log } from "@/lib/activity"

export const GET = withAuth(async (_req, _ctx, params) => {
  const unitId = params?.id
  if (!unitId) return err("Missing unit ID", 400)

  const unit = await db.unit.findUnique({
    where: { id: unitId },
    include: {
      agency: { select: { id: true, name: true, type: true } },
      assignments: {
        include: {
          incident: {
            select: { id: true, title: true, severity: true, status: true, latitude: true, longitude: true },
          },
        },
        orderBy: { assignedAt: "desc" },
        take: 20,
      },
      locations: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  })

  if (!unit || !unit.isActive) return err("Unit not found", 404)
  return ok(unit)
})

export const PATCH = withAuth(async (req, ctx, params) => {
  const unitId = params?.id
  if (!unitId) return err("Missing unit ID", 400)

  const validated = await validateBody(req, updateUnitSchema)
  if ("error" in validated) return validated.error

  const unit = await db.unit.update({
    where: { id: unitId },
    data: validated.data,
  })

  void log("UNIT_UPDATED", "UNIT", unit.id, {
    userId: ctx.userId,
    metadata: validated.data as Record<string, unknown>,
  })

  await Promise.all([
    emit(CHANNELS.DASHBOARD, "unit:updated", unit),
    emit(CHANNELS.unit(unit.id), "unit:updated", unit),
  ])

  return ok(unit)
})

export const DELETE = withAuth(async (_req, ctx, params) => {
  const unitId = params?.id
  if (!unitId) return err("Missing unit ID", 400)

  const unit = await db.unit.update({
    where: { id: unitId },
    data: {
      isActive: false,
      status: "OFFLINE",
    },
  })

  void log("UNIT_DELETED", "UNIT", unit.id, {
    userId: ctx.userId,
  })

  await emit(CHANNELS.DASHBOARD, "unit:updated", { id: unit.id, isActive: false })

  return ok({ id: unit.id })
})
