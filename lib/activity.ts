import { db } from "@/lib/db"

type Entity = "INCIDENT" | "UNIT" | "GEOFENCE" | "SOS" | "USER" | "HOSPITAL" | "VOLUNTEER"

export async function log(
  action: string,
  entity: Entity,
  entityId: string,
  options?: {
    userId?: string
    incidentId?: string
    metadata?: Record<string, unknown>
  }
): Promise<void> {
  db.activityLog
    .create({
      data: {
        action,
        entity,
        entityId,
        userId: options?.userId,
        incidentId: options?.incidentId,
        metadata: options?.metadata,
      },
    })
    .catch(console.error)
}
