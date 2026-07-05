import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { notifyVolunteerSchema } from "@/lib/validators/volunteer"
import { notify } from "@/lib/notifications"

export const POST = withAuth(async (req, _ctx, params) => {
  const volunteerId = params?.id
  if (!volunteerId) return err("Missing volunteer ID", 400)

  const volunteer = await db.volunteer.findUnique({
    where: { id: volunteerId },
    include: {
      user: {
        select: {
          id: true,
          phone: true,
        },
      },
    },
  })

  if (!volunteer) return err("Volunteer not found", 404)

  const validated = await validateBody(req, notifyVolunteerSchema)
  if ("error" in validated) return validated.error

  const body = validated.data

  const result = await notify({
    to: body.to,
    channel: body.channel,
    message: body.message,
    userId: volunteer.user.id,
  })

  return ok(result, 201)
})
