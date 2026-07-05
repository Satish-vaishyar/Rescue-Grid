import { withAuth } from "@/lib/auth-guard"
import { err, ok } from "@/lib/api-response"
import { validateBody } from "@/lib/validate"
import { mcpCallSchema } from "@/lib/validators/mcp"
import { db } from "@/lib/db"
import { invokeMcpTool } from "@/lib/mcp-tools"

const mutatingTools = new Set(["assign_unit_to_incident"])

const mcpMutationRoles = new Set([
  "SUPER_ADMIN",
  "OPERATOR",
  "AGENCY_NDRF",
  "AGENCY_AMBULANCE",
  "AGENCY_POLICE",
  "AGENCY_FIRE",
])

export const POST = withAuth(async (req, ctx) => {
  const validated = await validateBody(req, mcpCallSchema)
  if ("error" in validated) return validated.error

  const body = validated.data

  if (mutatingTools.has(body.tool) && !mcpMutationRoles.has(String(ctx.role))) {
    return err("Insufficient permissions for mutating MCP tools", 403)
  }

  try {
    const result = await invokeMcpTool(body.tool, body.args ?? {}, { userId: ctx.userId })

    void db.mCPToolInvocation
      .create({
        data: {
          toolName: body.tool,
          userId: ctx.userId,
          args: body.args,
          result,
          success: true,
        },
      })
      .catch(console.error)

    return ok(result)
  } catch (error) {
    void db.mCPToolInvocation
      .create({
        data: {
          toolName: body.tool,
          userId: ctx.userId,
          args: body.args,
          result: {
            error: String(error),
          },
          success: false,
        },
      })
      .catch(console.error)

    return err(error instanceof Error ? error.message : "MCP call failed", 400)
  }
})
