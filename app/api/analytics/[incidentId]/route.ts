import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"

export const GET = withAuth(async (_req, _ctx, params) => {
  const incidentId = params?.incidentId
  if (!incidentId) return err("Missing incident ID", 400)

  const report = await db.incidentReport.findUnique({
    where: { incidentId },
    include: {
      incident: {
        select: {
          id: true,
          title: true,
          severity: true,
          status: true,
          type: true,
          createdAt: true,
        },
      },
    },
  })

  if (!report) return err("Incident report not found", 404)

  return ok(report)
})
