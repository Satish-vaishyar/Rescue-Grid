import { log } from "@/lib/activity"
import { db } from "@/lib/db"
import { haversineKm } from "@/lib/haversine"
import { notify } from "@/lib/notifications"
import { CHANNELS, emit } from "@/lib/pusher"
import { fetchCurrentWeather } from "@/lib/weather"

export interface MCPToolSpec {
  name: string
  description: string
  inputSchema: Record<string, unknown>
}

// ─── Tool Specs (exposed via /api/mcp/tools) ────────────────────────────────

export const mcpTools: MCPToolSpec[] = [
  {
    name: "list_active_incidents",
    description:
      "List currently open incidents (REPORTED, VERIFIED, DISPATCHED, IN_PROGRESS) sorted by severity then recency. Returns id, title, type, severity, status, coordinates, and createdAt.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "number", minimum: 1, maximum: 100, description: "Max results, default 20" },
        severity: {
          type: "string",
          enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
          description: "Filter by severity",
        },
      },
    },
  },
  {
    name: "get_incident_details",
    description:
      "Get full details of a specific incident including assigned units, activity log, and weather snapshot.",
    inputSchema: {
      type: "object",
      properties: {
        incidentId: { type: "string", description: "The incident ID (cuid)" },
      },
      required: ["incidentId"],
    },
  },
  {
    name: "nearest_units",
    description:
      "Find nearest active (AVAILABLE or ON_SCENE) units to a coordinate, sorted by distance. Returns unit id, name, type, status, and distance in km.",
    inputSchema: {
      type: "object",
      properties: {
        latitude: { type: "number", description: "Incident latitude" },
        longitude: { type: "number", description: "Incident longitude" },
        limit: { type: "number", minimum: 1, maximum: 50, description: "Max results, default 10" },
        type: {
          type: "string",
          enum: ["AMBULANCE", "FIRE_TRUCK", "POLICE_VEHICLE", "NDRF_TEAM", "DRONE", "OTHER"],
          description: "Filter by unit type",
        },
      },
      required: ["latitude", "longitude"],
    },
  },
  {
    name: "assign_unit_to_incident",
    description:
      "Assign an available unit to an incident. Updates unit status to DISPATCHED and incident status to DISPATCHED. Use only when operator has confirmed the recommendation.",
    inputSchema: {
      type: "object",
      properties: {
        incidentId: { type: "string", description: "The incident ID" },
        unitId: { type: "string", description: "The unit ID to assign" },
        etaMinutes: {
          type: "number",
          minimum: 1,
          maximum: 1440,
          description: "Estimated arrival time in minutes",
        },
        notes: { type: "string", description: "Optional dispatch notes" },
      },
      required: ["incidentId", "unitId"],
    },
  },
  {
    name: "hospital_capacity_overview",
    description:
      "Return current ICU beds, general beds, and ventilator availability across all hospitals. Useful for triaging medical emergencies.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "find_nearest_hospitals",
    description:
      "Find nearest hospitals to a coordinate with their current ICU and general bed availability.",
    inputSchema: {
      type: "object",
      properties: {
        latitude: { type: "number", description: "Location latitude" },
        longitude: { type: "number", description: "Location longitude" },
        limit: { type: "number", minimum: 1, maximum: 20, description: "Max results, default 5" },
      },
      required: ["latitude", "longitude"],
    },
  },
  {
    name: "geocode_address",
    description:
      "Convert a text address (e.g. 'Connaught Place, New Delhi') to latitude/longitude coordinates using Mappls Geocoding API.",
    inputSchema: {
      type: "object",
      properties: {
        address: {
          type: "string",
          description: "The address or place name to geocode",
        },
      },
      required: ["address"],
    },
  },
  {
    name: "reverse_geocode",
    description:
      "Convert latitude/longitude coordinates to a human-readable address using Mappls Reverse Geocoding API.",
    inputSchema: {
      type: "object",
      properties: {
        latitude: { type: "number", description: "Latitude" },
        longitude: { type: "number", description: "Longitude" },
      },
      required: ["latitude", "longitude"],
    },
  },
  {
    name: "get_weather_at_location",
    description:
      "Get current weather conditions (temperature, rainfall, wind speed, flood risk) at a given coordinate. Important for assessing incident risk.",
    inputSchema: {
      type: "object",
      properties: {
        latitude: { type: "number", description: "Latitude" },
        longitude: { type: "number", description: "Longitude" },
      },
      required: ["latitude", "longitude"],
    },
  },
]

// ─── Tool Implementations ─────────────────────────────────────────────────────

async function listActiveIncidents(
  limit = 20,
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
) {
  return db.incident.findMany({
    where: {
      deletedAt: null,
      status: { in: ["REPORTED", "VERIFIED", "DISPATCHED", "IN_PROGRESS"] },
      ...(severity ? { severity } : {}),
    },
    orderBy: [{ severity: "desc" }, { createdAt: "desc" }],
    take: limit,
    select: {
      id: true,
      title: true,
      type: true,
      severity: true,
      status: true,
      latitude: true,
      longitude: true,
      address: true,
      createdAt: true,
      _count: { select: { assignments: true } },
    },
  })
}

async function getIncidentDetails(incidentId: string) {
  return db.incident.findFirst({
    where: { id: incidentId, deletedAt: null },
    include: {
      reportedBy: { select: { id: true, name: true } },
      assignments: {
        where: { closedAt: null },
        include: {
          unit: { select: { id: true, name: true, type: true, status: true } },
        },
      },
      activityLogs: { orderBy: { createdAt: "desc" }, take: 10 },
      weatherSnapshots: { orderBy: { recordedAt: "desc" }, take: 1 },
    },
  })
}

async function nearestUnits(
  latitude: number,
  longitude: number,
  limit = 10,
  type?: string
) {
  const units = await db.unit.findMany({
    where: {
      isActive: true,
      latitude: { not: null },
      longitude: { not: null },
      status: { in: ["AVAILABLE", "DISPATCHED", "ON_SCENE"] },
      ...(type ? { type: type as never } : {}),
    },
    select: {
      id: true,
      name: true,
      status: true,
      type: true,
      driverName: true,
      latitude: true,
      longitude: true,
    },
  })

  type UnitRow = (typeof units)[number]
  type UnitWithDistance = UnitRow & { distanceKm: number }

  return units
    .map((unit: UnitRow): UnitWithDistance => ({
      ...unit,
      distanceKm: haversineKm(
        latitude,
        longitude,
        unit.latitude ?? latitude,
        unit.longitude ?? longitude
      ),
    }))
    .sort((a: UnitWithDistance, b: UnitWithDistance) => a.distanceKm - b.distanceKm)
    .slice(0, limit)
}

async function assignUnitToIncident(
  incidentId: string,
  unitId: string,
  etaMinutes?: number,
  notes?: string,
  options?: { userId?: string }
) {
  const [incident, unit] = await Promise.all([
    db.incident.findUnique({
      where: { id: incidentId },
      select: { id: true, title: true, latitude: true, longitude: true, address: true },
    }),
    db.unit.findUnique({
      where: { id: unitId },
      select: { id: true, name: true, status: true, driverName: true, driverPhone: true },
    }),
  ])

  if (!incident) throw new Error(`Incident ${incidentId} not found`)
  if (!unit) throw new Error(`Unit ${unitId} not found`)
  if (unit.status === "OFFLINE") throw new Error(`Unit ${unit.name} is offline`)

  const [assignment] = await db.$transaction([
    db.incidentAssignment.create({
      data: { incidentId, unitId, userId: options?.userId, etaMinutes, notes },
    }),
    db.unit.update({ where: { id: unitId }, data: { status: "DISPATCHED" } }),
    db.incident.update({ where: { id: incidentId }, data: { status: "DISPATCHED" } }),
  ])

  if (unit.driverPhone) {
    void notify({
      to: unit.driverPhone,
      channel: ["SMS", "WHATSAPP"],
      message: `DISPATCH: ${unit.name} assigned to incident ${incident.title} at ${
        incident.address ?? `${incident.latitude},${incident.longitude}`
      }. ETA: ${etaMinutes ?? "ASAP"} min.`,
      incidentId,
    }).catch(console.error)
  }

  void log("UNIT_ASSIGNED", "INCIDENT", incidentId, {
    userId: options?.userId,
    metadata: { unitId, unitName: unit.name, etaMinutes },
  })

  const eventPayload = {
    incidentId,
    unitId,
    unitName: unit.name,
    driverName: unit.driverName,
    etaMinutes,
    assignedAt: assignment.assignedAt,
  }

  await Promise.all([
    emit(CHANNELS.DASHBOARD, "incident:assigned", eventPayload),
    emit(CHANNELS.incident(incidentId), "incident:assigned", eventPayload),
    emit(CHANNELS.unit(unitId), "incident:assigned", eventPayload),
  ])

  return {
    assignmentId: assignment.id,
    incidentTitle: incident.title,
    unitName: unit.name,
    etaMinutes: etaMinutes ?? null,
    assignedAt: assignment.assignedAt,
  }
}

async function hospitalCapacityOverview() {
  const hospitals = await db.hospital.findMany({
    select: {
      id: true,
      name: true,
      address: true,
      icuAvailable: true,
      icuTotal: true,
      generalAvailable: true,
      generalTotal: true,
      ventilatorsAvailable: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: "desc" },
  })

  type HospitalRow = (typeof hospitals)[number]
  const totals = hospitals.reduce(
    (
      acc: {
        icuAvailable: number
        icuTotal: number
        generalAvailable: number
        generalTotal: number
        ventilatorsAvailable: number
      },
      h: HospitalRow
    ) => {
      acc.icuAvailable += h.icuAvailable
      acc.icuTotal += h.icuTotal
      acc.generalAvailable += h.generalAvailable
      acc.generalTotal += h.generalTotal
      acc.ventilatorsAvailable += h.ventilatorsAvailable
      return acc
    },
    {
      icuAvailable: 0,
      icuTotal: 0,
      generalAvailable: 0,
      generalTotal: 0,
      ventilatorsAvailable: 0,
    }
  )

  return { totals, hospitals }
}

async function findNearestHospitals(latitude: number, longitude: number, limit = 5) {
  const hospitals = await db.hospital.findMany({
    where: { latitude: { not: null }, longitude: { not: null } },
    select: {
      id: true,
      name: true,
      address: true,
      latitude: true,
      longitude: true,
      icuAvailable: true,
      icuTotal: true,
      generalAvailable: true,
      generalTotal: true,
      ventilatorsAvailable: true,
      specialties: true,
    },
  })

  type HospRow = (typeof hospitals)[number]
  type HospWithDistance = HospRow & { distanceKm: number }
  return hospitals
    .map((h: HospRow): HospWithDistance => ({
      ...h,
      distanceKm: haversineKm(latitude, longitude, h.latitude!, h.longitude!),
    }))
    .sort((a: HospWithDistance, b: HospWithDistance) => a.distanceKm - b.distanceKm)
    .slice(0, limit)
}

async function geocodeAddress(address: string) {
  const apiKey = process.env.MAPPLS_API_KEY
  if (!apiKey) {
    return { error: "Mappls API key not configured", address }
  }

  const url = new URL("https://atlas.mappls.com/api/places/geocode")
  url.searchParams.set("address", address)
  url.searchParams.set("itemCount", "1")

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${apiKey}` },
  })

  if (!res.ok) {
    return { error: `Geocode API error: ${res.status}`, address }
  }

  const json = (await res.json()) as {
    copResults?: {
      latitude: string
      longitude: string
      formatted_address?: string
      placeName?: string
    }
  }

  if (!json.copResults) {
    return { error: "No results found", address }
  }

  return {
    latitude: parseFloat(json.copResults.latitude),
    longitude: parseFloat(json.copResults.longitude),
    formattedAddress: json.copResults.formatted_address ?? json.copResults.placeName ?? address,
  }
}

async function reverseGeocode(latitude: number, longitude: number) {
  const apiKey = process.env.MAPPLS_API_KEY
  if (!apiKey) {
    return { error: "Mappls API key not configured", latitude, longitude }
  }

  const url = new URL("https://apis.mappls.com/advancedmaps/v1/revGeocode")
  url.searchParams.set("lat", String(latitude))
  url.searchParams.set("lng", String(longitude))

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${apiKey}` },
  })

  if (!res.ok) {
    return { error: `Reverse geocode API error: ${res.status}`, latitude, longitude }
  }

  const json = (await res.json()) as {
    results?: {
      items?: Array<{
        address: {
          formattedAddress?: string
          locality?: string
          district?: string
          state?: string
        }
      }>
    }
  }

  const item = json.results?.items?.[0]
  if (!item) {
    return { error: "No results found", latitude, longitude }
  }

  return {
    latitude,
    longitude,
    formattedAddress: item.address.formattedAddress ?? "Address unavailable",
    locality: item.address.locality,
    district: item.address.district,
    state: item.address.state,
  }
}

async function getWeatherAtLocation(latitude: number, longitude: number) {
  const weather = await fetchCurrentWeather(latitude, longitude)

  const floodRisk =
    weather.rainfall === null
      ? "unknown"
      : weather.rainfall >= 20
      ? "high"
      : weather.rainfall >= 8
      ? "medium"
      : "low"

  return {
    latitude,
    longitude,
    temperature: weather.temperature,
    condition: weather.condition,
    rainfall: weather.rainfall,
    humidity: weather.humidity,
    windSpeed: weather.windSpeed,
    floodRisk,
  }
}

// ─── Dispatcher ───────────────────────────────────────────────────────────────

export async function invokeMcpTool(
  toolName: string,
  args: Record<string, unknown>,
  options?: { userId?: string }
) {
  switch (toolName) {
    case "list_active_incidents":
      return listActiveIncidents(
        typeof args.limit === "number" ? args.limit : 20,
        args.severity as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | undefined
      )

    case "get_incident_details":
      if (!args.incidentId) throw new Error("incidentId is required")
      return getIncidentDetails(String(args.incidentId))

    case "nearest_units":
      return nearestUnits(
        Number(args.latitude),
        Number(args.longitude),
        typeof args.limit === "number" ? args.limit : 10,
        typeof args.type === "string" ? args.type : undefined
      )

    case "assign_unit_to_incident":
      if (!args.incidentId) throw new Error("incidentId is required")
      if (!args.unitId) throw new Error("unitId is required")
      return assignUnitToIncident(
        String(args.incidentId),
        String(args.unitId),
        typeof args.etaMinutes === "number" ? args.etaMinutes : undefined,
        typeof args.notes === "string" ? args.notes : undefined,
        options
      )

    case "hospital_capacity_overview":
      return hospitalCapacityOverview()

    case "find_nearest_hospitals":
      return findNearestHospitals(
        Number(args.latitude),
        Number(args.longitude),
        typeof args.limit === "number" ? args.limit : 5
      )

    case "geocode_address":
      if (!args.address) throw new Error("address is required")
      return geocodeAddress(String(args.address))

    case "reverse_geocode":
      return reverseGeocode(Number(args.latitude), Number(args.longitude))

    case "get_weather_at_location":
      return getWeatherAtLocation(Number(args.latitude), Number(args.longitude))

    default:
      throw new Error(`Unknown MCP tool: ${toolName}`)
  }
}

// ─── Anthropic tool_use format (used in AI routes) ──────────────────────────

export function toAnthropicTools() {
  return mcpTools.map((tool) => ({
    name: tool.name,
    description: tool.description,
    input_schema: tool.inputSchema,
  }))
}
