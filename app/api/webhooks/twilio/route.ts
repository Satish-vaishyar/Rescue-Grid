import twilio from "twilio"
import { db } from "@/lib/db"

export async function POST(req: Request) {
  const signature = req.headers.get("X-Twilio-Signature") ?? ""
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  const url = `${appUrl}/api/webhooks/twilio`

  const body = await req.text()
  const params = Object.fromEntries(new URLSearchParams(body))

  const isValid = twilio.validateRequest(
    process.env.TWILIO_AUTH_TOKEN ?? "",
    signature,
    url,
    params
  )

  if (!isValid) {
    return new Response("Invalid signature", { status: 403 })
  }

  const { MessageSid, MessageStatus } = params as {
    MessageSid?: string
    MessageStatus?: string
  }

  if (MessageSid && MessageStatus) {
    const status =
      MessageStatus === "delivered"
        ? "DELIVERED"
        : MessageStatus === "failed" || MessageStatus === "undelivered"
        ? "FAILED"
        : "SENT"

    await db.notification.updateMany({
      where: {
        metadata: {
          path: ["sid"],
          equals: MessageSid,
        },
      },
      data: {
        status,
        ...(status === "DELIVERED" ? { deliveredAt: new Date() } : {}),
      },
    })
  }

  return new Response("OK", { status: 200 })
}
