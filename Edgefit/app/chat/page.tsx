"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Send } from "lucide-react"

import { isAuthError, logout, sendPrompt } from "@/lib/auth-client"
import { createStableId } from "@/lib/utils"
import { ChatWorkspace, type ChatMessage } from "@/components/chat/ChatWorkspace"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LoadingSpinner } from "@/components/LoadingSpinner"
import { useProtectedSession } from "@/lib/use-protected-session"
import { SessionStatus } from "@/components/SessionStatus"

export default function ChatPage() {
  const router = useRouter()
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: createStableId("welcome"),
      content: "Hi there! I'm your personal fitness assistant. How can I help you today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ])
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

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    const trimmedInput = input.trim()
    if (!trimmedInput || isLoading) {
      return
    }

    const userMessage: ChatMessage = {
      id: createStableId("user"),
      content: trimmedInput,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const botReply = await sendPrompt(trimmedInput)

      setMessages((prev) => [
        ...prev,
        {
          id: createStableId("bot"),
          content: botReply,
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
    return <LoadingSpinner fullScreen text="Loading chat..." />
  }

  if (sessionError) {
    return (
      <SessionStatus
        title="Unable to load chat"
        description={sessionError}
        retryLabel="Retry Session Check"
        onRetry={retrySessionCheck}
      />
    )
  }

  return (
    <ChatWorkspace
      title="Fitness Assistant"
      subtitle="Online"
      primaryNavHref="/llm-interaction"
      primaryNavLabel="LLM Interface"
      primaryNavIcon={<Send className="mr-2 h-5 w-5" />}
      messages={messages}
      isSending={isLoading}
      sendingText="AI is thinking..."
      onLogout={handleLogout}
    >
      <form onSubmit={handleSendMessage} className="flex gap-3 rounded-[1.5rem] border border-brand-accent/15 bg-brand-light/60 p-3 shadow-sm flex-row items-end">
        <Input
          type="text"
          placeholder="Ask about workouts, diet plans, or fitness tips..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="h-12 flex-1 rounded-2xl border-brand-accent/20 bg-white/95 shadow-sm"
        />
        <Button
          type="submit"
          className="h-12 rounded-2xl bg-brand-green px-6 text-white shadow-lg transition-all duration-300 hover:bg-green-700 hover:shadow-xl w-auto"
          disabled={isLoading}
        >
          <Send className="h-5 w-5" />
        </Button>
      </form>
    </ChatWorkspace>
  )
}
