export type BackendJsonResponse<T> = {
  status: number
  ok: boolean
  payload: T
}

const BACKEND_REQUEST_TIMEOUT_MS = 10_000

function getBackendApiUrl() {
  const backendUrl = process.env.BACKEND_API_URL
  if (!backendUrl) {
    throw new Error("BACKEND_API_URL is not configured")
  }

  return backendUrl.replace(/\/$/, "")
}

async function readJsonPayload<T>(response: Response): Promise<T> {
  return response.json().catch(() => ({} as T))
}

function buildErrorPayload(detail: string) {
  return { detail }
}

async function fetchWithTimeout(input: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
      headers: {
        ...(init.headers ?? {}),
        "Content-Type": "application/json",
      },
    })
  } finally {
    clearTimeout(timeout)
  }
}

export async function forwardJsonRequest<T>(
  path: string,
  init: RequestInit,
): Promise<BackendJsonResponse<T>> {
  try {
    const response = await fetchWithTimeout(`${getBackendApiUrl()}${path}`, init, BACKEND_REQUEST_TIMEOUT_MS)

    const payload = await readJsonPayload<T>(response)

    return {
      status: response.status,
      ok: response.ok,
      payload,
    }
  } catch (error) {
    const detail = error instanceof Error && error.name === "AbortError"
      ? "Backend request timed out"
      : error instanceof Error
        ? error.message
        : "Backend request failed"

    const status = detail === "Backend request timed out" ? 504 : 503

    return {
      status,
      ok: false,
      payload: buildErrorPayload(detail) as T,
    }
  }
}

export function extractErrorMessage(payload: unknown, fallback: string) {
  if (payload && typeof payload === "object") {
    const maybeDetail = (payload as { detail?: unknown }).detail
    if (typeof maybeDetail === "string" && maybeDetail.trim()) {
      return maybeDetail
    }
  }

  return fallback
}
