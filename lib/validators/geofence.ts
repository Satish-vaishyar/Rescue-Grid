import { GeofenceTrigger, GeofenceType, IncidentSeverity } from "@prisma/client"
import { z } from "zod"

export const createGeofenceSchema = z.object({
  label: z.string().min(2).max(160),
  type: z.nativeEnum(GeofenceType),
  trigger: z.nativeEnum(GeofenceTrigger),
  severity: z.nativeEnum(IncidentSeverity).optional(),
  centerLat: z.number().min(-90).max(90),
  centerLng: z.number().min(-180).max(180),
  radiusMeters: z.number().int().min(10).max(50000),
  incidentId: z.string().optional(),
  expiresAt: z.string().datetime().optional(),
})

export const updateGeofenceSchema = createGeofenceSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required")

export const triggerGeofenceSchema = z.object({
  unitId: z.string().min(1),
  incidentId: z.string().optional(),
  direction: z.nativeEnum(GeofenceTrigger).optional(),
  distanceMeters: z.number().min(0).optional(),
})
