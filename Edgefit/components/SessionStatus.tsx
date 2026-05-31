"use client"

import Link from "next/link"
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface SessionStatusProps {
  title: string
  description: string
  retryLabel?: string
  onRetry: () => void
}

export function SessionStatus({
  title,
  description,
  retryLabel = "Try Again",
  onRetry,
}: SessionStatusProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-light via-white to-brand-light flex items-center justify-center px-6">
      <Card className="w-full max-w-lg border-brand-accent/20 shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl text-brand-dark">{title}</CardTitle>
          <CardDescription className="text-base text-brand-dark/70">{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={onRetry} className="w-full bg-brand-green hover:bg-green-700">
            <RotateCcw className="mr-2 h-4 w-4" />
            {retryLabel}
          </Button>
          <Button asChild variant="outline" className="w-full border-brand-green text-brand-green hover:bg-brand-green hover:text-white">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Home
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
