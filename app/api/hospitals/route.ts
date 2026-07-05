import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { ok } from "@/lib/api-response"
import { log } from "@/lib/activity"
import { validateBody } from "@/lib/validate"
import { createHospitalSchema } from "@/lib/validators/hospital"

export const GET = withAuth(async () => {
  const hospitals = await db.hospital.findMany({
    orderBy: [{ updatedAt: "asc" }, { name: "asc" }],
  })

  return ok(hospitals)
})

export const POST = withAuth(async (req, ctx) => {
  const validated = await validateBody(req, createHospitalSchema)
  if ("error" in validated) return validated.error

  const hospital = await db.hospital.create({
    data: {
      ...validated.data,
      bloodStock: validated.data.bloodStock,
    },
  })

  void log("HOSPITAL_CREATED", "HOSPITAL", hospital.id, {
    userId: ctx.userId,
    metadata: { name: hospital.name },
  })

  return ok(hospital, 201)
})
