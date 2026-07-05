import { withAuth } from "@/lib/auth-guard"
import { err, ok } from "@/lib/api-response"
import { AI_MODEL, SYSTEM_PROMPT, anthropic } from "@/lib/ai"
import { invokeMcpTool, toAnthropicTools } from "@/lib/mcp-tools"
import { validateBody } from "@/lib/validate"
import { aiChatSchema } from "@/lib/validators/ai"

export const runtime = "nodejs"

const mutatingTools = new Set(["assign_unit_to_incident"])

const mcpMutationRoles = new Set([
  "SUPER_ADMIN",
  "OPERATOR",
  "AGENCY_NDRF",
  "AGENCY_AMBULANCE",
  "AGENCY_POLICE",
  "AGENCY_FIRE",
])

function stringifyContext(context: Record<string, unknown>) {
  return Object.keys(context).length > 0 ? JSON.stringify(context, null, 2) : "{}"
}

export const POST = withAuth(async (req, ctx) => {
  if (!process.env.ANTHROPIC_API_KEY) {
    return err("AI service is not configured", 503)
  }

  const validated = await validateBody(req, aiChatSchema)
  if ("error" in validated) return validated.error

  const { message, context, history, incidentId, maxToolCalls } = validated.data

  const userPromptSections = [
    `Operator context: role=${ctx.role}, agencyId=${ctx.agencyId ?? "none"}`,
    `Additional context JSON:\n${stringifyContext(context)}`,
    incidentId ? `Focus incident ID: ${incidentId}` : null,
    `User question:\n${message}`,
  ].filter(Boolean)

  const conversation: Array<{
    role: "user" | "assistant"
    content: string | Array<Record<string, unknown>>
  }> = []

  for (const item of history) {
    conversation.push({ role: item.role, content: item.content })
  }

  conversation.push({
    role: "user",
    content: userPromptSections.join("\n\n"),
  })

  if (incidentId) {
    try {
      const incident = await invokeMcpTool(
        "get_incident_details",
        { incidentId },
        { userId: ctx.userId }
      )

      conversation.push({
        role: "assistant",
        content: `Preloaded incident context:\n${JSON.stringify(incident, null, 2)}`,
      })
    } catch {
      // If incident preload fails we still continue with normal chat flow.
    }
  }

  const toolTrace: Array<{
    name: string
    success: boolean
    error?: string
  }> = []

  let remainingCalls = maxToolCalls
  let response = await anthropic.messages.create({
    model: AI_MODEL,
    max_tokens: 1200,
    system: SYSTEM_PROMPT,
    messages: conversation,
    tools: toAnthropicTools(),
  })

  while (response.stop_reason === "tool_use" && remainingCalls > 0) {
    const toolUses = response.content.filter((block) => block.type === "tool_use")
    if (toolUses.length === 0) {
      break
    }

    const toolResults = await Promise.all(
      toolUses.map(async (toolUse) => {
        if (mutatingTools.has(toolUse.name) && !mcpMutationRoles.has(String(ctx.role))) {
          const permissionError = "Insufficient permissions for mutating MCP tools"
          toolTrace.push({ name: toolUse.name, success: false, error: permissionError })

          return {
            type: "tool_result",
            tool_use_id: toolUse.id,
            content: permissionError,
            is_error: true,
          }
        }

        try {
          const result = await invokeMcpTool(toolUse.name, toolUse.input, {
            userId: ctx.userId,
          })

          toolTrace.push({ name: toolUse.name, success: true })

          return {
            type: "tool_result",
            tool_use_id: toolUse.id,
            content: JSON.stringify(result),
          }
        } catch (toolError) {
          const message = toolError instanceof Error ? toolError.message : "Tool execution failed"
          toolTrace.push({ name: toolUse.name, success: false, error: message })

          return {
            type: "tool_result",
            tool_use_id: toolUse.id,
            content: message,
            is_error: true,
          }
        }
      })
    )

    conversation.push({
      role: "assistant",
      content: response.content as Array<Record<string, unknown>>,
    })

    conversation.push({
      role: "user",
      content: toolResults,
    })

    remainingCalls -= 1

    response = await anthropic.messages.create({
      model: AI_MODEL,
      max_tokens: 1200,
      system: SYSTEM_PROMPT,
      messages: conversation,
      tools: toAnthropicTools(),
    })
  }

  const textBlocks = response.content.filter((block) => block.type === "text")
  const answer = textBlocks.map((block) => block.text).join("\n").trim()

  return ok({
    answer: answer || "No textual answer generated.",
    stopReason: response.stop_reason,
    remainingToolCalls: remainingCalls,
    toolTrace,
    usage: response.usage,
  })
})
