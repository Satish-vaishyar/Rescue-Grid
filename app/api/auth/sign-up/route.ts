import { withPublic } from "@/lib/auth-guard"
import { ok } from "@/lib/api-response"
import { db } from "@/lib/db"
import { validateBody } from "@/lib/validate"
import { signUpSchema } from "@/lib/validators/auth"

export const POST = withPublic(async (req) => {
  const validated = await validateBody(req, signUpSchema)
  if ("error" in validated) return validated.error

  const body = validated.data

  const user = await db.user.upsert({
    where: { clerkId: body.clerkId },
    create: {
      clerkId: body.clerkId,
      email: body.email,
      name: body.name,
      phone: body.phone,
      avatarUrl: body.avatarUrl,
      role: body.role,
      agencyId: body.agencyId,
    },
    update: {
      email: body.email,
      name: body.name,
      phone: body.phone,
      avatarUrl: body.avatarUrl,
      role: body.role,
      agencyId: body.agencyId,
      isActive: true,
    },
  })

  return ok(user, 201)
})
