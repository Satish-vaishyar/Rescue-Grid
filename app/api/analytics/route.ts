import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { ok } from "@/lib/api-response"

export const GET = withAuth(async () => {
  const [
    totalIncidents,
    activeIncidents,
    totalUnits,
    availableUnits,
    incidentsByType,
    incidentsBySeverity,
    avgResponse,
    recentIncidents,
  ] = await Promise.all([
    db.incident.count({ where: { deletedAt: null } }),
    db.incident.count({
      where: {
        deletedAt: null,
        status: { in: ["REPORTED", "VERIFIED", "DISPATCHED", "IN_PROGRESS"] },
      },
    }),
    db.unit.count({ where: { isActive: true } }),
    db.unit.count({ where: { isActive: true, status: "AVAILABLE" } }),
    db.incident.groupBy({
      by: ["type"],
      _count: { _all: true },
      where: { deletedAt: null },
    }),
    db.incident.groupBy({
      by: ["severity"],
      _count: { _all: true },
      where: { deletedAt: null },
    }),
    db.incidentReport.aggregate({
      _avg: { responseTimeMinutes: true },
    }),
    db.incident.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        title: true,
        type: true,
        severity: true,
        status: true,
        createdAt: true,
      },
    }),
  ])

  return ok({
    totals: {
      totalIncidents,
      activeIncidents,
      totalUnits,
      availableUnits,
      avgResponseMinutes: avgResponse._avg.responseTimeMinutes ?? null,
    },
    incidentsByType: incidentsByType.map((item) => ({ type: item.type, count: item._count._all })),
    incidentsBySeverity: incidentsBySeverity.map((item) => ({ severity: item.severity, count: item._count._all })),
    recentIncidents,
  })
})
