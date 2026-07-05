import { NotificationChannel } from "@prisma/client"
import { z } from "zod"

export const createVolunteerSchema = z.object({
  userId: z.string().min(1),
  skills: z.array(z.string().min(1)).default([]),
  certificationUrl: z.string().url().optional(),
  isAvailable: z.boolean().optional(),
})

export const updateVolunteerSchema = z
  .object({
    skills: z.array(z.string().min(1)).optional(),
    certificationUrl: z.string().url().optional(),
    isAvailable: z.boolean().optional(),
    rating: z.number().min(0).max(5).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "At least one field is required")

export const notifyVolunteerSchema = z.object({
  to: z.string().min(1),
  message: z.string().min(1).max(1000),
  channel: z.array(z.nativeEnum(NotificationChannel)).min(1),
})
