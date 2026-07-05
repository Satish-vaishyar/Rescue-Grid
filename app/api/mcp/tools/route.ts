import { withPublic } from "@/lib/auth-guard"
import { ok } from "@/lib/api-response"
import { mcpTools } from "@/lib/mcp-tools"

export const GET = withPublic(async () => {
  return ok({
    name: "RescueGrid MCP Tools",
    version: "1.0.0",
    tools: mcpTools,
  })
})
