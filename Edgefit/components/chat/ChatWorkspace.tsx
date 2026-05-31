"use client"

import type React from "react"
import { useEffect, useRef } from "react"
import Link from "next/link"
import { Dumbbell, LogOut, Mail, Menu, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

export type ChatMessage = {
  id: string
  content: string
  sender: "user" | "bot"
  timestamp: Date
  error?: boolean
}

interface ChatWorkspaceProps {
  title: string
  subtitle: string
  primaryNavHref: string
  primaryNavLabel: string
  primaryNavIcon: React.ReactNode
  messages: ChatMessage[]
  isSending: boolean
  sendingText: string
  onLogout: () => void
  children: React.ReactNode
}

function renderRichText(content: string) {
  return content.split("\n").map((paragraph, index) => {
    const listItemMatch = paragraph.match(/^(\d+)\.\s+(.+)$/)
    if (listItemMatch) {
      return (
        <div key={index} className="flex gap-2">
          <span className="font-semibold text-brand-green">{listItemMatch[1]}.</span>
          <p className="text-gray-700">
            {listItemMatch[2].split("**").map((part, partIndex) =>
              partIndex % 2 === 0 ? (
                part
              ) : (
                <strong key={partIndex} className="text-brand-green">
                  {part}
                </strong>
              ),
            )}
          </p>
        </div>
      )
    }

    return (
      <p key={index} className="text-gray-700">
        {paragraph.split("**").map((part, partIndex) =>
          partIndex % 2 === 0 ? (
            part
          ) : (
            <strong key={partIndex} className="text-brand-green">
              {part}
            </strong>
          ),
        )}
      </p>
    )
  })
}

export function ChatWorkspace({
  title,
  subtitle,
  primaryNavHref,
  primaryNavLabel,
  primaryNavIcon,
  messages,
  isSending,
  sendingText,
  onLogout,
  children,
}: ChatWorkspaceProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isSending])

  const navItemClass =
    "edge-nav-drawer-link"

  return (
    <div className="flex min-h-dvh overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(42,157,143,0.1),transparent_28%),radial-gradient(circle_at_top_right,rgba(92,184,92,0.08),transparent_26%),linear-gradient(180deg,#ffffff_0%,#f7fbf7_100%)]">
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="default"
            size="icon"
            className="absolute right-4 top-4 z-20 rounded-full bg-white/90 shadow-lg shadow-brand-dark/10 backdrop-blur md:hidden hover:bg-white"
          >
            <Menu className="h-5 w-5 text-brand-green" />
          </Button>
        </SheetTrigger>
        <SheetContent
          side="right"
          className="w-[280px] border-l border-white/10 bg-slate-950/95 text-white backdrop-blur-xl sm:w-[320px]"
        >
          <SheetHeader className="space-y-3 px-4 pt-2 text-left">
            <SheetTitle className="flex w-full items-center justify-start gap-2 text-left text-white">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-white/10">
                <Dumbbell className="h-5 w-5" />
              </span>
              <span className="text-2xl font-bold">EdgeFit-AI</span>
            </SheetTitle>
          </SheetHeader>

          <div className="mx-4 mt-5 border-b border-white/10" />

          <div className="flex h-[calc(100%-6rem)] flex-col justify-between px-4 pb-4">
            <div className="mt-6 space-y-3">
              <Button variant="ghost" className={navItemClass} asChild>
                <Link href="/dashboard">
                  <User className="mr-2 h-5 w-5" />
                  Dashboard
                </Link>
              </Button>
              <Button variant="ghost" className={navItemClass} asChild>
                <Link href="/contact">
                  <Mail className="mr-2 h-5 w-5" />
                  Contact
                </Link>
              </Button>
              <Button variant="ghost" className={navItemClass} asChild>
                <Link href={primaryNavHref}>
                  {primaryNavIcon}
                  <span className="ml-2">{primaryNavLabel}</span>
                </Link>
              </Button>
            </div>

            <div className="pt-6">
              <Button
                variant="outline"
                className="w-full border-red-500/40 bg-red-600 text-white hover:bg-red-700 hover:text-white"
                onClick={onLogout}
              >
                <LogOut className="mr-2 h-5 w-5" />
                Logout
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <div className="hidden md:flex md:w-72 md:flex-col md:fixed md:inset-y-0 border-r border-white/10 bg-slate-950/95 text-white shadow-2xl shadow-slate-950/20 backdrop-blur-xl">
        <div className="flex flex-col flex-grow pt-5 overflow-y-auto">
          <div className="flex flex-shrink-0 items-center justify-start gap-3 border-b-2 border-gray-700 px-6 pb-4 text-left">
            <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-white/10">
              <Dumbbell className="h-6 w-6" />
            </span>
            <span className="text-2xl font-bold">EdgeFit-AI</span>
          </div>

          <div className="flex flex-col justify-between flex-1">
            <nav className="flex flex-col justify-start space-y-3 px-4 py-6">
              <Button variant="ghost" className={navItemClass} asChild>
                <Link href="/dashboard" >
                  <User className="mr-2 h-5 w-5" />
                  <p>Dashboard</p>
                </Link>
              </Button>
              <Button variant="ghost" className={navItemClass} asChild>
                <Link href="/contact">
                  <Mail className="mr-2 h-5 w-5" />
                  <p>Contact</p>
                </Link>
              </Button>
              <Button variant="ghost" className={navItemClass} asChild>
                <Link href={primaryNavHref}>
                  {primaryNavIcon}
                  <span>{primaryNavLabel}</span>
                </Link>
              </Button>
            </nav>

            <div className="p-4">
              <Button
                variant="outline"
                className="w-full border-red-500/40 bg-red-600 text-white hover:bg-red-700 hover:text-white"
                onClick={onLogout}
              >
                <LogOut className="mr-2 h-5 w-5" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col md:pl-72">
        <header className="edge-nav-shell-accent sticky top-0 z-10">
          <div className="flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-4">
              <Avatar className="h-11 w-11 border-2 border-white/20 shadow-lg shadow-black/10">
                <AvatarImage src="/bot-img.svg" alt="Bot" className="invert" />
                <AvatarFallback className="bg-white font-semibold text-black">FC</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-semibold sm:text-xl">{title}</h1>
                <p className="truncate text-xs text-white/80 sm:text-sm">{subtitle}</p>
              </div>
            </div>

            <div className="edge-nav-chip hidden sm:inline-flex">
              Live assistant
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[88%] rounded-[1.5rem] px-4 py-3 shadow-lg transition-all duration-300 hover:-translate-y-0.5 md:max-w-[72%] md:px-5 md:py-4 ${
                    message.sender === "user"
                      ? "bg-gradient-to-br from-brand-green to-green-700 text-white shadow-brand-green/20"
                      : message.error
                        ? "border border-red-200 bg-red-50 text-red-700"
                        : "border border-brand-accent/20 bg-white/95 text-brand-dark backdrop-blur"
                  }`}
                >
                  {message.sender === "bot" ? (
                    <div className="space-y-3">
                      {message.error ? <p>{message.content}</p> : renderRichText(message.content)}
                    </div>
                  ) : (
                    <p className="text-sm md:text-base">{message.content}</p>
                  )}
                  <p
                    className={`mt-2 text-xs ${
                      message.sender === "user" ? "text-white/80" : message.error ? "text-red-500" : "text-brand-dark/40"
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </p>
                </div>
              </div>
            ))}
            {isSending && (
              <div className="flex justify-start">
                <div className="max-w-[88%] rounded-[1.5rem] border border-brand-accent/20 bg-white/95 px-4 py-3 shadow-lg md:max-w-[72%] md:px-5 md:py-4">
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-200 border-t-brand-green" />
                    <span>{sendingText}</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="border-t border-white/10 bg-white/90 px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </div>
      </div>
    </div>
  )
}
