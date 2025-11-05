"use client"

import { useState } from "react"
import type { Event, TicketFormData } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Minus, Plus, ShoppingCart } from "lucide-react"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

interface TicketPurchaseProps {
  event: Event
}

export function TicketPurchase({ event }: TicketPurchaseProps) {
  const [quantity, setQuantity] = useState(1)
  const [formData, setFormData] = useState<TicketFormData>({
    attendee_name: "",
    attendee_email: "",
    attendee_phone: "",
    quantity: 1,
  })
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(price)
  }

  const totalPrice = event.ticket_price * quantity

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity >= 1 && newQuantity <= Math.min(5, event.available_tickets)) {
      setQuantity(newQuantity)
      setFormData((prev) => ({ ...prev, quantity: newQuantity }))
    }
  }

  const handleInputChange = (field: keyof TicketFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handlePurchase = async () => {
    if (!formData.attendee_name || !formData.attendee_email) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const ticketResponse = await fetch("/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          event_id: event.id,
          attendee_name: formData.attendee_name,
          attendee_email: formData.attendee_email,
          attendee_phone: formData.attendee_phone,
          quantity: quantity,
          price: totalPrice,
        }),
      })

      if (!ticketResponse.ok) {
        throw new Error("Failed to create ticket")
      }

      const { ticket_id } = await ticketResponse.json()

      const paymentResponse = await fetch("/api/payment/initialize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.attendee_email,
          amount: totalPrice * 100, // Paystack expects amount in kobo
          ticket_id: ticket_id,
          event_title: event.title,
        }),
      })

      if (!paymentResponse.ok) {
        throw new Error("Failed to initialize payment")
      }

      const { authorization_url } = await paymentResponse.json()

      window.location.href = authorization_url
    } catch (error) {
      console.error("[v0] Purchase error:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to process purchase. Please try again.",
        variant: "destructive",
      })
      setIsLoading(false)
    }
  }

  return (
    <Card className="sticky top-8">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Get Your Tickets</span>
          <Badge variant="outline">{formatPrice(event.ticket_price)}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Quantity Selection */}
        <div>
          <Label className="text-sm font-medium mb-3 block">Number of Tickets</Label>
          <div className="flex items-center justify-between bg-muted rounded-lg p-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleQuantityChange(quantity - 1)}
              disabled={quantity <= 1}
            >
              <Minus className="w-4 h-4" />
            </Button>
            <span className="font-medium text-lg px-4">{quantity}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleQuantityChange(quantity + 1)}
              disabled={quantity >= Math.min(5, event.available_tickets)}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Maximum 5 tickets per purchase</p>
        </div>

        {/* Attendee Information */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="name" className="text-sm font-medium">
              Full Name *
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={formData.attendee_name}
              onChange={(e) => handleInputChange("attendee_name", e.target.value)}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="email" className="text-sm font-medium">
              Email Address *
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={formData.attendee_email}
              onChange={(e) => handleInputChange("attendee_email", e.target.value)}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="phone" className="text-sm font-medium">
              Phone Number
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Enter your phone number"
              value={formData.attendee_phone}
              onChange={(e) => handleInputChange("attendee_phone", e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        {/* Order Summary */}
        <div className="border-t pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span>Tickets ({quantity}x)</span>
            <span>{formatPrice(event.ticket_price * quantity)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
        </div>

        {/* Purchase Button */}
        <Button
          onClick={handlePurchase}
          disabled={isLoading || event.available_tickets === 0}
          className="w-full"
          size="lg"
        >
          {isLoading ? (
            "Processing..."
          ) : event.available_tickets === 0 ? (
            "Sold Out"
          ) : (
            <>
              <ShoppingCart className="w-4 h-4 mr-2" />
              Purchase Tickets
            </>
          )}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          Secure payment powered by Paystack. You will receive your tickets via email.
        </p>
      </CardContent>
    </Card>
  )
}
