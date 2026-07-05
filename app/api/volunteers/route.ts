import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { ok } from "@/lib/api-response"
import { log } from "@/lib/activity"
import { validateBody } from "@/lib/validate"
import { createVolunteerSchema } from "@/lib/validators/volunteer"

export const GET = withAuth(async () => {
  const volunteers = await db.volunteer.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true } },
    },
  })

  return ok(volunteers)
})

export const POST = withAuth(async (req, ctx) => {
  const validated = await validateBody(req, createVolunteerSchema)
  if ("error" in validated) return validated.error

  const volunteer = await db.volunteer.create({
    data: validated.data,
    include: {
      user: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true } },
    },
  })

  void log("VOLUNTEER_CREATED", "VOLUNTEER", volunteer.id, {
    userId: ctx.userId,
    metadata: { volunteerUserId: volunteer.userId, skillsCount: volunteer.skills.length },
  })

  return ok(volunteer, 201)
})
