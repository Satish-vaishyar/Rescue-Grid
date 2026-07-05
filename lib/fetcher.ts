export interface ApiEnvelope<T> {
  data: T
  error: string | null
  details?: unknown
}

export async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
  })

  let json: ApiEnvelope<T> | { error?: string } = { data: undefined as T, error: null }
  try {
    json = await res.json()
  } catch {
    json = { error: null }
  }

  if (!res.ok) {
    throw new Error((json as { error?: string }).error ?? `HTTP ${res.status}`)
  }

  return (json as ApiEnvelope<T>).data
}

async function request<TBody, TResponse>(method: "POST" | "PATCH", url: string, body: TBody): Promise<TResponse> {
  const res = await fetch(url, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })

  const json = (await res.json()) as ApiEnvelope<TResponse>

  if (!res.ok) {
    const error = new Error(json.error ?? `HTTP ${res.status}`)
    Object.assign(error, { details: json.details, status: res.status })
    throw error
  }

  return json.data
}

export function apiPost<TBody, TResponse>(url: string, body: TBody) {
  return request<TBody, TResponse>("POST", url, body)
}

export function apiPatch<TBody, TResponse>(url: string, body: TBody) {
  return request<TBody, TResponse>("PATCH", url, body)
}
