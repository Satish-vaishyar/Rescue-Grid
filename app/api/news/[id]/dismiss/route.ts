import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { dismissNewsSchema } from "@/lib/validators/news"

export const POST = withAuth(async (req, _ctx, params) => {
  const newsId = params?.id
  if (!newsId) return err("Missing news ID", 400)

  const validated = await validateBody(req, dismissNewsSchema)
  if ("error" in validated) return validated.error

  const body = validated.data

  const newsItem = await db.newsItem.update({
    where: { id: newsId },
    data: {
      status: "DISMISSED",
      metadata: {
        dismissalReason: body.reason,
      },
    },
  })

  return ok(newsItem)
})
