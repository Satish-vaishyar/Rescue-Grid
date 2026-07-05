import PusherServer from "pusher"
import PusherClient from "pusher-js"

const hasServerConfig =
  !!process.env.PUSHER_APP_ID &&
  !!process.env.NEXT_PUBLIC_PUSHER_KEY &&
  !!process.env.PUSHER_SECRET &&
  !!process.env.NEXT_PUBLIC_PUSHER_CLUSTER

export const pusherServer = hasServerConfig
  ? new PusherServer({
      appId: process.env.PUSHER_APP_ID!,
      key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
      secret: process.env.PUSHER_SECRET!,
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
      useTLS: true,
    })
  : null

let pusherClient: PusherClient | null = null

export function getPusherClient(): PusherClient {
  if (typeof window === "undefined") {
    throw new Error("getPusherClient() called on server")
  }

  if (!process.env.NEXT_PUBLIC_PUSHER_KEY || !process.env.NEXT_PUBLIC_PUSHER_CLUSTER) {
    throw new Error("Pusher client env vars are missing")
  }

  if (!pusherClient) {
    pusherClient = new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
      authEndpoint: "/api/pusher/auth",
    })
  }

  return pusherClient
}

export async function emit(channel: string, event: string, data: unknown): Promise<void> {
  if (!pusherServer) return
  await pusherServer.trigger(channel, event, data)
}

export const CHANNELS = {
  DASHBOARD: "presence-dashboard",
  incident: (id: string) => `private-incident.${id}`,
  unit: (id: string) => `private-unit.${id}`,
  sos: (token: string) => `private-sos.${token}`,
  user: (clerkId: string) => `private-user.${clerkId}`,
} as const
