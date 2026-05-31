"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { getSession, isAuthError } from "@/lib/auth-client"

export function useProtectedSession() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [sessionError, setSessionError] = useState<string | null>(null)

  const verifySession = useCallback(async () => {
    setIsLoading(true)
    setSessionError(null)

    try {
      await getSession()
      setIsLoading(false)
    } catch (error) {
      console.error("Session check failed:", error)

      if (isAuthError(error)) {
        router.replace("/login")
        return
      }

      const message = error instanceof Error ? error.message : "Unable to verify your session right now."
      setSessionError(message)
      setIsLoading(false)
    }
  }, [router])

  useEffect(() => {
    verifySession()
  }, [verifySession])

  return {
    isLoading,
    sessionError,
    retrySessionCheck: verifySession,
  }
}
