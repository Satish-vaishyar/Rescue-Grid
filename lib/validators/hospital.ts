import { z } from "zod"

export const createHospitalSchema = z.object({
  name: z.string().min(2).max(160),
  address: z.string().max(500).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  icuAvailable: z.number().int().min(0).default(0),
  icuTotal: z.number().int().min(0).default(0),
  generalAvailable: z.number().int().min(0).default(0),
  generalTotal: z.number().int().min(0).default(0),
  ventilatorsAvailable: z.number().int().min(0).default(0),
  bloodStock: z.record(z.string(), z.number().int().min(0)).optional(),
  specialties: z.array(z.string().min(1)).default([]),
})

export const updateHospitalSchema = createHospitalSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required")

export const updateCapacitySchema = z.object({
  icuAvailable: z.number().int().min(0).optional(),
  icuTotal: z.number().int().min(0).optional(),
  generalAvailable: z.number().int().min(0).optional(),
  generalTotal: z.number().int().min(0).optional(),
  ventilatorsAvailable: z.number().int().min(0).optional(),
  bloodStock: z.record(z.string(), z.number().int().min(0)).optional(),
})
