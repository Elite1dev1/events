"use client"

import { useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

export default function PaymentCallback() {
  const searchParams = useSearchParams()
  const router = useRouter()

  useEffect(() => {
    const reference = searchParams.get("reference")

    if (!reference) {
      setTimeout(() => router.push("/"), 2000)
      return
    }

    // Verify payment
    fetch("/api/payment/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ reference }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.status === "success") {
          setTimeout(() => {
            router.push("/")
          }, 3000)
        } else {
          setTimeout(() => {
            router.push("/")
          }, 3000)
        }
      })
      .catch((error) => {
        console.error("Verification error:", error)
        setTimeout(() => {
          router.push("/")
        }, 3000)
      })
  }, [searchParams, router])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            Processing Payment...
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-muted-foreground">
            Please wait while we verify your payment and send your ticket via email...
          </p>
          <p className="text-sm text-muted-foreground">You will be redirected shortly.</p>
        </CardContent>
      </Card>
    </div>
  )
}
