import { auth } from "@clerk/nextjs/server"
import { Role } from "@prisma/client"
import { NextResponse } from "next/server"
import { err } from "@/lib/api-response"
import { db } from "@/lib/db"

export interface AuthContext {
  clerkId: string
  userId: string
  role: Role
  agencyId: string | null
}

type RouteParams = Record<string, string>
type RouteHandler = (req: Request, ctx: AuthContext, params?: RouteParams) => Promise<NextResponse>
type PublicRouteHandler = (req: Request, params?: RouteParams) => Promise<NextResponse>

async function resolveParams(
  routeCtx?: { params?: RouteParams | Promise<RouteParams> } | undefined
): Promise<RouteParams | undefined> {
  if (!routeCtx?.params) return undefined
  return routeCtx.params instanceof Promise ? routeCtx.params : routeCtx.params
}

export function withAuth(handler: RouteHandler, allowedRoles?: Role[]) {
  return async (req: Request, routeCtx?: { params?: RouteParams | Promise<RouteParams> }) => {
    const params = await resolveParams(routeCtx)

    const { userId: clerkId } = await auth()

    if (!clerkId) {
      return err("Unauthorized", 401)
    }

    const user = await db.user.findUnique({
      where: { clerkId },
      select: { id: true, role: true, agencyId: true, isActive: true },
    })

    if (!user || !user.isActive) {
      return err("User not found or deactivated", 403)
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return err("Insufficient permissions", 403)
    }

    const ctx: AuthContext = {
      clerkId,
      userId: user.id,
      role: user.role,
      agencyId: user.agencyId,
    }

    return handler(req, ctx, params)
  }
}

export function withPublic(handler: PublicRouteHandler) {
  return async (req: Request, routeCtx?: { params?: RouteParams | Promise<RouteParams> }) => {
    const params = await resolveParams(routeCtx)
    return handler(req, params)
  }
}
