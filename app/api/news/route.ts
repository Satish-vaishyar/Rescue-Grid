import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { paginated } from "@/lib/api-response"
import { validateQuery } from "@/lib/validate"
import { listNewsSchema } from "@/lib/validators/news"

export const GET = withAuth(async (req) => {
  const validated = validateQuery(req, listNewsSchema)
  if ("error" in validated) return validated.error

  const { status, page, limit } = validated.data

  const where = {
    ...(status ? { status } : {}),
  }

  const [items, total] = await Promise.all([
    db.newsItem.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.newsItem.count({ where }),
  ])

  return paginated(items, total, page, limit)
})
