"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function EventError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("[v0] Event page error:", error)
  }, [error])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-bold">Something went wrong!</h2>
        <p className="text-muted-foreground">{error.message || "Failed to load event details"}</p>
        <div className="flex gap-4 justify-center">
          <Button onClick={() => (window.location.href = "/")}>Go Back Home</Button>
          <Button onClick={reset} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    </div>
  )
}
