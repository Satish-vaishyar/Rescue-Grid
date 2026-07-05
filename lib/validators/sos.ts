import { SOSEventTriggerType } from "@prisma/client"
import { z } from "zod"

export const sosTriggerSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  triggerType: z.nativeEnum(SOSEventTriggerType),
  userId: z.string().optional(),
  contactPhones: z.array(z.string().min(6).max(24)).optional(),
})

export const sosLocationSchema = z.object({
  trackingToken: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().min(0).max(1000).optional(),
})
