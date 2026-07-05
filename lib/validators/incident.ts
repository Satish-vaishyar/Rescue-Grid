import { IncidentSeverity, IncidentStatus, IncidentType } from "@prisma/client"
import { z } from "zod"

export const createIncidentSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(5000).optional(),
  address: z.string().max(500).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  type: z.nativeEnum(IncidentType),
  severity: z.nativeEnum(IncidentSeverity),
})

export const updateIncidentSchema = z
  .object({
    title: z.string().min(3).max(200).optional(),
    description: z.string().max(5000).optional(),
    address: z.string().max(500).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    type: z.nativeEnum(IncidentType).optional(),
    severity: z.nativeEnum(IncidentSeverity).optional(),
    status: z.nativeEnum(IncidentStatus).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "At least one field is required")

export const listIncidentsSchema = z.object({
  status: z.nativeEnum(IncidentStatus).optional(),
  severity: z.nativeEnum(IncidentSeverity).optional(),
  type: z.nativeEnum(IncidentType).optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const assignIncidentSchema = z.object({
  unitId: z.string().min(1),
  etaMinutes: z.number().int().min(1).max(1440).optional(),
  notes: z.string().max(2000).optional(),
})

export const escalateIncidentSchema = z.object({
  severity: z.nativeEnum(IncidentSeverity),
  reason: z.string().max(2000).optional(),
})

export const closeIncidentSchema = z.object({
  summary: z.string().max(5000).optional(),
  responseTimeMinutes: z.number().int().min(0).max(1440).optional(),
  delayCauses: z.array(z.string().max(200)).default([]),
})
