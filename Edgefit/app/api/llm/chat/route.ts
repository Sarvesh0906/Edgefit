import { NextRequest, NextResponse } from "next/server"

import { AUTH_COOKIE_NAME } from "@/lib/auth-session"
import { extractErrorMessage, forwardJsonRequest } from "@/lib/server/backend"

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value

  if (!token) {
    return NextResponse.json({ detail: "Not authenticated" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  if (!body) {
    return NextResponse.json({ detail: "Invalid request body" }, { status: 400 })
  }

  const backendResponse = await forwardJsonRequest<{ response?: string }>("/bot/chat/", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  })

  if (!backendResponse.ok) {
    return NextResponse.json(
      { detail: extractErrorMessage(backendResponse.payload, "Failed to get response from server") },
      { status: backendResponse.status },
    )
  }

  return NextResponse.json(backendResponse.payload, { status: 200 })
}
