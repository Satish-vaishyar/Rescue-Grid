import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { updateHospitalSchema } from "@/lib/validators/hospital"

export const GET = withAuth(async (_req, _ctx, params) => {
  const hospitalId = params?.id
  if (!hospitalId) return err("Missing hospital ID", 400)

  const hospital = await db.hospital.findUnique({ where: { id: hospitalId } })
  if (!hospital) return err("Hospital not found", 404)

  return ok(hospital)
})

export const PATCH = withAuth(async (req, _ctx, params) => {
  const hospitalId = params?.id
  if (!hospitalId) return err("Missing hospital ID", 400)

  const validated = await validateBody(req, updateHospitalSchema)
  if ("error" in validated) return validated.error

  const hospital = await db.hospital.update({
    where: { id: hospitalId },
    data: {
      ...validated.data,
      bloodStock: validated.data.bloodStock,
    },
  })

  return ok(hospital)
})
