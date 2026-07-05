import { Webhook } from "svix"
import { headers } from "next/headers"
import { db } from "@/lib/db"
import { Role } from "@prisma/client"

export async function POST(req: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET
  if (!secret) {
    return new Response("Webhook secret not configured", { status: 500 })
  }

  const headerPayload = await headers()
  const svixId = headerPayload.get("svix-id")
  const svixTimestamp = headerPayload.get("svix-timestamp")
  const svixSignature = headerPayload.get("svix-signature")

  if (!svixId || !svixTimestamp || !svixSignature) {
    return new Response("Missing svix headers", { status: 400 })
  }

  const payload = await req.text()
  const wh = new Webhook(secret)

  let event: { type: string; data: Record<string, unknown> }

  try {
    event = wh.verify(payload, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as { type: string; data: Record<string, unknown> }
  } catch {
    return new Response("Invalid signature", { status: 400 })
  }

  if (event.type === "user.created" || event.type === "user.updated") {
    const data = event.data as {
      id: string
      email_addresses?: Array<{ email_address: string }>
      first_name?: string
      last_name?: string
      phone_numbers?: Array<{ phone_number: string }>
      image_url?: string
    }

    await db.user.upsert({
      where: { clerkId: data.id },
      create: {
        clerkId: data.id,
        email: data.email_addresses?.[0]?.email_address ?? `${data.id}@invalid.local`,
        name: `${data.first_name ?? ""} ${data.last_name ?? ""}`.trim() || "Unnamed User",
        phone: data.phone_numbers?.[0]?.phone_number,
        avatarUrl: data.image_url,
        role: Role.CITIZEN,
      },
      update: {
        email: data.email_addresses?.[0]?.email_address ?? undefined,
        name: `${data.first_name ?? ""} ${data.last_name ?? ""}`.trim() || undefined,
        phone: data.phone_numbers?.[0]?.phone_number,
        avatarUrl: data.image_url,
        isActive: true,
      },
    })
  }

  if (event.type === "user.deleted") {
    const data = event.data as { id: string }
    await db.user.updateMany({
      where: { clerkId: data.id },
      data: { isActive: false },
    })
  }

  return new Response("OK", { status: 200 })
}
