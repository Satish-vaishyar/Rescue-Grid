import { ZodError, ZodSchema } from "zod"
import { NextResponse } from "next/server"
import { err } from "@/lib/api-response"

export async function validateBody<T>(
  req: Request,
  schema: ZodSchema<T>
): Promise<{ data: T } | { error: NextResponse }> {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return { error: err("Invalid JSON body", 400) }
  }

  const result = schema.safeParse(body)
  if (!result.success) {
    return {
      error: err("Validation failed", 422, formatZodError(result.error)),
    }
  }

  return { data: result.data }
}

export function validateQuery<T>(
  req: Request,
  schema: ZodSchema<T>
): { data: T } | { error: NextResponse } {
  const url = new URL(req.url)
  const params = Object.fromEntries(url.searchParams)
  const result = schema.safeParse(params)

  if (!result.success) {
    return {
      error: err("Invalid query parameters", 422, formatZodError(result.error)),
    }
  }

  return { data: result.data }
}

function formatZodError(error: ZodError) {
  return error.errors.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }))
}
