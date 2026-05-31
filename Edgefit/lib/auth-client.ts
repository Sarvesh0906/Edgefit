export class ApiError extends Error {
  status: number
  payload: unknown

  constructor(status: number, message: string, payload: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.payload = payload
  }
}

export function isAuthError(error: unknown) {
  return error instanceof ApiError && error.status === 401
}

function extractDetail(payload: unknown, fallback: string) {
  if (payload && typeof payload === "object") {
    const maybeDetail = (payload as { detail?: unknown }).detail
    if (typeof maybeDetail === "string" && maybeDetail.trim()) {
      return maybeDetail
    }
  }

  return fallback
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    cache: "no-store",
    credentials: "include",
    headers: {
      ...(init.headers ?? {}),
      "Content-Type": "application/json",
    },
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new ApiError(response.status, extractDetail(payload, response.statusText), payload)
  }

  return payload as T
}

export type SessionUser = {
  username: string
  email?: string | null
  full_name?: string | null
}

export type LoginCredentials = {
  username: string
  password: string
}

export type RegisterCredentials = {
  username: string
  email: string
  full_name: string
  password: string
}

export async function login(credentials: LoginCredentials) {
  return requestJson<{ message?: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  })
}

export async function register(credentials: RegisterCredentials) {
  return requestJson<{ message?: string }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(credentials),
  })
}

export async function getSession() {
  return requestJson<SessionUser>("/api/auth/session", {
    method: "GET",
  })
}

export async function logout() {
  return requestJson<{ message?: string }>("/api/auth/logout", {
    method: "POST",
  })
}

export async function sendPrompt(prompt: string) {
  const payload = await requestJson<{ response: string }>("/api/llm/chat", {
    method: "POST",
    body: JSON.stringify({ prompt }),
  })

  return payload.response
}
