import { NextRequest, NextResponse } from "next/server"

import { extractErrorMessage, forwardJsonRequest } from "@/lib/server/backend"

export async function POST(request: NextRequest) {
  const payload = await request.json().catch(() => null)

  if (!payload) {
    return NextResponse.json({ detail: "Invalid request body" }, { status: 400 })
  }

  const backendResponse = await forwardJsonRequest<{ message?: string }>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  })

  if (!backendResponse.ok) {
    return NextResponse.json(
      { detail: extractErrorMessage(backendResponse.payload, "Registration failed") },
      { status: backendResponse.status },
    )
  }

  return NextResponse.json(backendResponse.payload, { status: backendResponse.status })
}
