import { PrismaClient, IncidentSeverity, IncidentStatus, IncidentType, Role, UnitStatus, UnitType } from "@prisma/client"

const db = new PrismaClient()

async function main() {
  const agency = await db.agency.upsert({
    where: { id: "seed-agency-ndrf" },
    update: {},
    create: {
      id: "seed-agency-ndrf",
      name: "National Disaster Response Force",
      type: "NDRF",
      phone: "+91-112",
      address: "New Delhi, India",
    },
  })

  const user = await db.user.upsert({
    where: { clerkId: "seed-clerk-admin" },
    update: {},
    create: {
      clerkId: "seed-clerk-admin",
      email: "admin@rescuegrid.in",
      name: "Seed Admin",
      role: Role.SUPER_ADMIN,
      agencyId: agency.id,
      isActive: true,
    },
  })

  const unit = await db.unit.create({
    data: {
      name: "NDRF Unit Alpha",
      type: UnitType.NDRF_TEAM,
      status: UnitStatus.AVAILABLE,
      vehicleNumber: "DL-01-RG-1001",
      driverName: "Rakesh Singh",
      driverPhone: "+919999999999",
      latitude: 28.6139,
      longitude: 77.209,
      agencyId: agency.id,
      isActive: true,
    },
  })

  const incident = await db.incident.create({
    data: {
      title: "Major road collision",
      description: "Multi-vehicle collision with injuries reported.",
      address: "Connaught Place, New Delhi",
      latitude: 28.6315,
      longitude: 77.2167,
      type: IncidentType.ACCIDENT,
      severity: IncidentSeverity.HIGH,
      status: IncidentStatus.REPORTED,
      reportedById: user.id,
    },
  })

  await db.incidentAssignment.create({
    data: {
      incidentId: incident.id,
      unitId: unit.id,
      userId: user.id,
      etaMinutes: 8,
      notes: "Auto-seeded assignment",
    },
  })
}

main()
  .then(async () => {
    await db.$disconnect()
  })
  .catch(async (error) => {
    console.error(error)
    await db.$disconnect()
    process.exit(1)
  })
