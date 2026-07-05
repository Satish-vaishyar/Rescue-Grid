import { withAuth } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { updateCapacitySchema } from "@/lib/validators/hospital"
import { CHANNELS, emit } from "@/lib/pusher"

export const PATCH = withAuth(async (req, _ctx, params) => {
  const hospitalId = params?.id
  if (!hospitalId) return err("Missing hospital ID", 400)

  const validated = await validateBody(req, updateCapacitySchema)
  if ("error" in validated) return validated.error

  const hospital = await db.hospital.update({
    where: { id: hospitalId },
    data: {
      ...validated.data,
      bloodStock: validated.data.bloodStock,
    },
  })

  await emit(CHANNELS.DASHBOARD, "hospital:capacity", {
    id: hospital.id,
    icuAvailable: hospital.icuAvailable,
    icuTotal: hospital.icuTotal,
    generalAvailable: hospital.generalAvailable,
    generalTotal: hospital.generalTotal,
    updatedAt: hospital.updatedAt,
  })

  return ok(hospital)
})
