"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Send } from "lucide-react"

import { isAuthError, logout, sendPrompt } from "@/lib/auth-client"
import { createStableId } from "@/lib/utils"
import { ChatWorkspace, type ChatMessage } from "@/components/chat/ChatWorkspace"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { LoadingSpinner } from "@/components/LoadingSpinner"
import { useProtectedSession } from "@/lib/use-protected-session"
import { SessionStatus } from "@/components/SessionStatus"

export default function LLMInteractionPage() {
  const router = useRouter()
  const [prompt, setPrompt] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { isLoading: isInitialLoading, sessionError, retrySessionCheck } = useProtectedSession()

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error("Logout failed:", error)
    } finally {
      router.push("/")
    }
  }

  const sendPromptToApi = async () => {
    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt || isLoading) {
      return
    }

    setMessages((prev) => [
      ...prev,
      {
        id: createStableId("user"),
        content: trimmedPrompt,
        sender: "user",
        timestamp: new Date(),
      },
    ])
    setPrompt("")
    setIsLoading(true)

    try {
      const response = await sendPrompt(trimmedPrompt)
      setMessages((prev) => [
        ...prev,
        {
          id: createStableId("bot"),
          content: response,
          sender: "bot",
          timestamp: new Date(),
        },
      ])
    } catch (error) {
      console.error("Error:", error)

      if (isAuthError(error)) {
        router.replace("/login")
        return
      }

      const errorMessage = error instanceof Error ? error.message : "Something went wrong. Please try again later."
      setMessages((prev) => [
        ...prev,
        {
          id: createStableId("error"),
          content: `Error: ${errorMessage}`,
          sender: "bot",
          timestamp: new Date(),
          error: true,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  if (isInitialLoading) {
    return <LoadingSpinner fullScreen text="Loading LLM interface..." />
  }

  if (sessionError) {
    return (
      <SessionStatus
        title="Unable to load LLM interface"
        description={sessionError}
        retryLabel="Retry Session Check"
        onRetry={retrySessionCheck}
      />
    )
  }

  return (
    <ChatWorkspace
      title="LLM Interface"
      subtitle="Advanced AI Interaction"
      primaryNavHref="/chat"
      primaryNavLabel="Chat"
      primaryNavIcon={<Send className="mr-2 h-5 w-5" />}
      messages={messages}
      isSending={isLoading}
      sendingText="Generating response..."
      onLogout={handleLogout}
    >
      <div className="flex flex-col gap-4 rounded-[1.5rem] border border-brand-accent/15 bg-brand-light/60 p-3 shadow-sm">
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter your prompt here..."
          rows={4}
          className="resize-none rounded-2xl border-brand-accent/20 bg-white/95 shadow-sm"
        />
        <Button
          onClick={sendPromptToApi}
          disabled={isLoading}
          className="h-12 rounded-2xl bg-brand-green px-6 text-white shadow-lg transition-all duration-300 hover:bg-green-700 hover:shadow-xl sm:w-fit"
        >
          {isLoading ? "Generating..." : "Generate"}
        </Button>
      </div>
    </ChatWorkspace>
  )
}
