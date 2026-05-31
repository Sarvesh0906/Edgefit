import { NextRequest, NextResponse } from "next/server"

import { AUTH_COOKIE_NAME } from "@/lib/auth-session"
import { extractErrorMessage, forwardJsonRequest } from "@/lib/server/backend"

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value

  if (!token) {
    return NextResponse.json({ detail: "Not authenticated" }, { status: 401 })
  }

  const backendResponse = await forwardJsonRequest<{
    username?: string
    email?: string | null
    full_name?: string | null
  }>("/auth/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!backendResponse.ok) {
    return NextResponse.json(
      { detail: extractErrorMessage(backendResponse.payload, "Session invalid") },
      { status: backendResponse.status },
    )
  }

  return NextResponse.json(backendResponse.payload, { status: 200 })
}
