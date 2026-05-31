import { NextRequest, NextResponse } from "next/server"

import { extractErrorMessage, forwardJsonRequest } from "@/lib/server/backend"
import { AUTH_COOKIE_NAME, getAuthCookieOptions } from "@/lib/auth-session"

export async function POST(request: NextRequest) {
  const credentials = await request.json().catch(() => null)

  if (!credentials) {
    return NextResponse.json({ detail: "Invalid request body" }, { status: 400 })
  }

  const backendResponse = await forwardJsonRequest<{
    access_token?: string
    token_type?: string
    user?: { username?: string; email?: string; full_name?: string }
  }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  })

  if (!backendResponse.ok) {
    return NextResponse.json(
      { detail: extractErrorMessage(backendResponse.payload, "Login failed") },
      { status: backendResponse.status },
    )
  }

  const response = NextResponse.json({
    message: "Login successful",
    user: backendResponse.payload.user ?? null,
  })

  if (backendResponse.payload.access_token) {
    response.cookies.set(AUTH_COOKIE_NAME, backendResponse.payload.access_token, getAuthCookieOptions())
  }

  return response
}
