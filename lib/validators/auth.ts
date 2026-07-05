import { z } from "zod"
import { Role } from "@prisma/client"

export const signUpSchema = z.object({
  clerkId: z.string().min(1),
  email: z.string().email(),
  name: z.string().min(1).max(120),
  phone: z.string().min(6).max(24).optional(),
  avatarUrl: z.string().url().optional(),
  role: z.nativeEnum(Role).optional(),
  agencyId: z.string().optional(),
})
