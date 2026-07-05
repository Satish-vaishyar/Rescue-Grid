import { withPublic } from "@/lib/auth-guard"
import { err, ok } from "@/lib/api-response"

export const POST = withPublic(async (req) => {
  const secret = req.headers.get("x-cron-secret")
  if (!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET) {
    return err("Unauthorized", 401)
  }

  const { scrapeAllFeeds } = await import("@/lib/news-scraper")
  const result = await scrapeAllFeeds()

  return ok(result)
})
