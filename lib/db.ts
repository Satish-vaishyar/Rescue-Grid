import { PrismaClient } from "@prisma/client"

declare global {
  // eslint-disable-next-line no-var
  var __rescuegrid_prisma: PrismaClient | undefined
}

export const db =
  global.__rescuegrid_prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  })

if (process.env.NODE_ENV !== "production") {
  global.__rescuegrid_prisma = db
}
