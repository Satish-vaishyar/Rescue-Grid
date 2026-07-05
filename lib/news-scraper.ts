import { db } from "@/lib/db"
import { emit, CHANNELS } from "@/lib/pusher"

interface ScrapeResult {
  inserted: number
  skipped: number
}

export async function scrapeAllFeeds(): Promise<ScrapeResult> {
  // Placeholder implementation for cron route. Replace with real feed adapters.
  const sampleItems = [
    {
      source: "ANI",
      headline: "Localized flooding reported after heavy rain",
      summary: "Waterlogging has been reported across key roads.",
      confidence: 68,
    },
    {
      source: "PTI",
      headline: "Minor fire incident controlled by local teams",
      summary: "Authorities confirm no casualties.",
      confidence: 84,
    },
  ]

  let inserted = 0
  let skipped = 0

  for (const item of sampleItems) {
    const existing = await db.newsItem.findFirst({
      where: {
        source: item.source,
        headline: item.headline,
      },
      select: { id: true },
    })

    if (existing) {
      skipped += 1
      continue
    }

    await db.newsItem.create({
      data: item,
    })
    inserted += 1
  }

  if (inserted > 0) {
    await emit(CHANNELS.DASHBOARD, "news:scraped", { count: inserted })
  }

  return { inserted, skipped }
}
