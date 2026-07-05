import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { updateVolunteerSchema } from "@/lib/validators/volunteer"

export const GET = withAuth(async (_req, _ctx, params) => {
  const volunteerId = params?.id
  if (!volunteerId) return err("Missing volunteer ID", 400)

  const volunteer = await db.volunteer.findUnique({
    where: { id: volunteerId },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true } },
    },
  })

  if (!volunteer) return err("Volunteer not found", 404)
  return ok(volunteer)
})

export const PATCH = withAuth(async (req, _ctx, params) => {
  const volunteerId = params?.id
  if (!volunteerId) return err("Missing volunteer ID", 400)

  const validated = await validateBody(req, updateVolunteerSchema)
  if ("error" in validated) return validated.error

  const volunteer = await db.volunteer.update({
    where: { id: volunteerId },
    data: validated.data,
    include: {
      user: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true } },
    },
  })

  return ok(volunteer)
})
