import { z } from "zod"

const aiHistoryItemSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(4000),
})

export const aiChatSchema = z.object({
  message: z.string().min(1).max(4000),
  incidentId: z.string().min(1).optional(),
  context: z.record(z.string(), z.unknown()).default({}),
  history: z.array(aiHistoryItemSchema).max(12).default([]),
  maxToolCalls: z.coerce.number().int().min(0).max(6).default(4),
})
