import { withPublic } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { sosLocationSchema } from "@/lib/validators/sos"
import { CHANNELS, emit } from "@/lib/pusher"

export const POST = withPublic(async (req) => {
  const validated = await validateBody(req, sosLocationSchema)
  if ("error" in validated) return validated.error

  const body = validated.data

  const sosEvent = await db.sOSEvent.findUnique({
    where: { trackingToken: body.trackingToken },
    select: { id: true, trackingToken: true, status: true },
  })

  if (!sosEvent) {
    return err("Invalid tracking token", 404)
  }

  const location = await db.sOSLocation.create({
    data: {
      sosEventId: sosEvent.id,
      latitude: body.latitude,
      longitude: body.longitude,
      accuracy: body.accuracy,
    },
  })

  await emit(CHANNELS.sos(body.trackingToken), "sos:location", {
    sosEventId: sosEvent.id,
    latitude: location.latitude,
    longitude: location.longitude,
    accuracy: location.accuracy,
    createdAt: location.createdAt,
  })

  return ok(location, 201)
})
