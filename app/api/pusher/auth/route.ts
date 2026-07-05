import { auth } from "@clerk/nextjs/server"
import { err } from "@/lib/api-response"
import { db } from "@/lib/db"
import { pusherServer } from "@/lib/pusher"

export async function POST(req: Request) {
  if (!pusherServer) {
    return err("Pusher server not configured", 503)
  }

  const { userId: clerkId } = await auth()
  if (!clerkId) return err("Unauthorized", 401)

  const user = await db.user.findUnique({
    where: { clerkId },
    select: { id: true, name: true, role: true },
  })

  if (!user) {
    return err("User not found", 403)
  }

  const body = await req.text()
  const params = new URLSearchParams(body)
  const socketId = params.get("socket_id")
  const channelName = params.get("channel_name")

  if (!socketId || !channelName) {
    return err("Missing socket_id or channel_name", 400)
  }

  let authResponse: string

  if (channelName.startsWith("presence-")) {
    authResponse = pusherServer.authorizeChannel(socketId, channelName, {
      user_id: user.id,
      user_info: {
        name: user.name,
        role: user.role,
      },
    })
  } else {
    authResponse = pusherServer.authorizeChannel(socketId, channelName)
  }

  return new Response(authResponse, {
    headers: { "Content-Type": "application/json" },
  })
}
