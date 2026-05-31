import { NextRequest, NextResponse } from "next/server"

import { AUTH_COOKIE_NAME, getAuthCookieOptions } from "@/lib/auth-session"
import { extractErrorMessage, forwardJsonRequest } from "@/lib/server/backend"

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ message: "Logged out" })

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value

  if (token) {
    const backendResponse = await forwardJsonRequest<{ message?: string }>("/auth/logout", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!backendResponse.ok) {
      console.error("Backend logout failed:", extractErrorMessage(backendResponse.payload, "Logout failed"))
    }
  }

  response.cookies.set(AUTH_COOKIE_NAME, "", {
    ...getAuthCookieOptions(),
    maxAge: 0,
  })
  return response
}
