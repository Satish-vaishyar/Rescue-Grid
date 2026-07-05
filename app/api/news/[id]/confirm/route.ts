import { IncidentStatus } from "@prisma/client"
import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { confirmNewsSchema } from "@/lib/validators/news"
import { CHANNELS, emit } from "@/lib/pusher"

export const POST = withAuth(async (req, ctx, params) => {
  const newsId = params?.id
  if (!newsId) return err("Missing news ID", 400)

  const validated = await validateBody(req, confirmNewsSchema)
  if ("error" in validated) return validated.error

  const body = validated.data

  const [newsItem, incident] = await db.$transaction([
    db.newsItem.update({
      where: { id: newsId },
      data: { status: "CONFIRMED" },
    }),
    db.incident.create({
      data: {
        title: body.title,
        description: body.description,
        type: body.type,
        severity: body.severity,
        latitude: body.latitude,
        longitude: body.longitude,
        address: body.address,
        status: IncidentStatus.REPORTED,
        reportedById: ctx.userId,
        newsItemId: newsId,
      },
    }),
  ])

  await emit(CHANNELS.DASHBOARD, "incident:created", {
    id: incident.id,
    title: incident.title,
    severity: incident.severity,
    latitude: incident.latitude,
    longitude: incident.longitude,
    createdAt: incident.createdAt,
  })

  return ok({ newsItem, incident })
})
