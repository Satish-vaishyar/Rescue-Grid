import { IncidentSeverity, IncidentType, NewsStatus } from "@prisma/client"
import { z } from "zod"

export const listNewsSchema = z.object({
  status: z.nativeEnum(NewsStatus).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const confirmNewsSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(5000).optional(),
  type: z.nativeEnum(IncidentType),
  severity: z.nativeEnum(IncidentSeverity),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().max(500).optional(),
})

export const dismissNewsSchema = z.object({
  reason: z.string().max(1000).optional(),
})
