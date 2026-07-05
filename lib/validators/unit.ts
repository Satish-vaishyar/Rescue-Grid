import { UnitStatus, UnitType } from "@prisma/client"
import { z } from "zod"

export const createUnitSchema = z.object({
  name: z.string().min(2).max(120),
  type: z.nativeEnum(UnitType),
  status: z.nativeEnum(UnitStatus).optional(),
  vehicleNumber: z.string().max(60).optional(),
  driverName: z.string().max(120).optional(),
  driverPhone: z.string().max(24).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  agencyId: z.string().optional(),
})

export const updateUnitSchema = createUnitSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required")

export const listUnitsSchema = z.object({
  status: z.nativeEnum(UnitStatus).optional(),
  type: z.nativeEnum(UnitType).optional(),
  agencyId: z.string().optional(),
  search: z.string().optional(),
  incidentLat: z.coerce.number().min(-90).max(90).optional(),
  incidentLng: z.coerce.number().min(-180).max(180).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const unitLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  speed: z.number().min(0).max(300).optional(),
  heading: z.number().min(0).max(360).optional(),
  accuracy: z.number().min(0).max(1000).optional(),
})
