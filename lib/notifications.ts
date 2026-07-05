import twilio from "twilio"
import { NotificationChannel, NotificationStatus } from "@prisma/client"
import { db } from "@/lib/db"

interface NotifyInput {
  to: string | string[]
  message: string
  channel: NotificationChannel | NotificationChannel[]
  incidentId?: string
  sosEventId?: string
  userId?: string
  twiml?: string
  mediaUrl?: string
}

const hasTwilioConfig =
  !!process.env.TWILIO_ACCOUNT_SID &&
  !!process.env.TWILIO_AUTH_TOKEN &&
  !!process.env.TWILIO_PHONE_NUMBER

const twilioClient = hasTwilioConfig
  ? twilio(process.env.TWILIO_ACCOUNT_SID!, process.env.TWILIO_AUTH_TOKEN!)
  : null

export async function notify(input: NotifyInput) {
  const toList = Array.isArray(input.to) ? input.to : [input.to]
  const channels = Array.isArray(input.channel) ? input.channel : [input.channel]

  const results: Array<{ id: string; status: NotificationStatus; sid?: string }> = []

  for (const to of toList) {
    for (const channel of channels) {
      const notification = await db.notification.create({
        data: {
          channel,
          status: NotificationStatus.PENDING,
          recipientPhone: to,
          message: input.message,
          incidentId: input.incidentId,
          sosEventId: input.sosEventId,
          userId: input.userId,
        },
      })

      try {
        if (!twilioClient) {
          throw new Error("Twilio is not configured")
        }

        let sid: string | undefined

        if (channel === NotificationChannel.SMS) {
          const msg = await twilioClient.messages.create({
            to,
            from: process.env.TWILIO_PHONE_NUMBER!,
            body: input.message,
          })
          sid = msg.sid
        }

        if (channel === NotificationChannel.VOICE) {
          const call = await twilioClient.calls.create({
            to,
            from: process.env.TWILIO_PHONE_NUMBER!,
            twiml: input.twiml ?? `<Response><Say>${input.message}</Say></Response>`,
          })
          sid = call.sid
        }

        if (channel === NotificationChannel.WHATSAPP) {
          const msg = await twilioClient.messages.create({
            to: `whatsapp:${to}`,
            from: process.env.TWILIO_WHATSAPP_NUMBER!,
            body: input.message,
            ...(input.mediaUrl ? { mediaUrl: [input.mediaUrl] } : {}),
          })
          sid = msg.sid
        }

        await db.notification.update({
          where: { id: notification.id },
          data: {
            status: NotificationStatus.SENT,
            sentAt: new Date(),
            metadata: { sid },
          },
        })

        results.push({ id: notification.id, status: NotificationStatus.SENT, sid })
      } catch (error) {
        await db.notification.update({
          where: { id: notification.id },
          data: {
            status: NotificationStatus.FAILED,
            metadata: { error: String(error) },
          },
        })

        results.push({ id: notification.id, status: NotificationStatus.FAILED })
      }
    }
  }

  return results
}
