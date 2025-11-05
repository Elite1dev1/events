"use client"

import type { Ticket, Event } from "@/lib/types"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, MapPin, User, CreditCard, QrCode, Download } from "lucide-react"

interface TicketDisplayProps {
  ticket: Ticket & { event: Event }
}

export function TicketDisplay({ ticket }: TicketDisplayProps) {
  const eventDate = new Date(ticket.event.date)
  const formattedDate = eventDate.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })
  const formattedTime = eventDate.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  })

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(price)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      default:
        return "bg-red-500/10 text-red-500 border-red-500/20"
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Your Event Ticket</h1>
        <p className="text-muted-foreground">
          {ticket.payment_status === "completed"
            ? "Your ticket is confirmed and ready to use"
            : "Payment is being processed"}
        </p>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10 pb-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-balance mb-2">{ticket.event.title}</h2>
              <Badge className={getStatusColor(ticket.payment_status)}>
                {ticket.payment_status.charAt(0).toUpperCase() + ticket.payment_status.slice(1)}
              </Badge>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{formatPrice(ticket.price)}</div>
              <div className="text-sm text-muted-foreground">
                {ticket.ticket_type.charAt(0).toUpperCase() + ticket.ticket_type.slice(1)}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-primary" />
                <div>
                  <div className="font-medium">{ticket.attendee_name}</div>
                  <div className="text-sm text-muted-foreground">{ticket.attendee_email}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-primary" />
                <div>
                  <div className="font-medium">{formattedDate}</div>
                  <div className="text-sm text-muted-foreground">{formattedTime}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-primary" />
                <div className="font-medium">{ticket.event.location}</div>
              </div>

              {ticket.payment_reference && (
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-primary" />
                  <div>
                    <div className="font-medium">Payment Reference</div>
                    <div className="text-sm text-muted-foreground font-mono">{ticket.payment_reference}</div>
                  </div>
                </div>
              )}
            </div>

            {ticket.qr_code && (
              <div className="flex flex-col items-center justify-center p-6 bg-muted rounded-lg">
                <QrCode className="w-8 h-8 text-primary mb-3" />
                <div className="text-center">
                  <div className="font-medium mb-2">Entry Code</div>
                  <div className="font-mono text-lg font-bold bg-background px-4 py-2 rounded border">
                    {ticket.qr_code}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">Present this code at the entrance</div>
                </div>
              </div>
            )}
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold mb-3">Event Details</h3>
            <p className="text-muted-foreground text-sm text-pretty">
              {ticket.event.description || "Join us for an unforgettable experience!"}
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="font-medium mb-2">Important Information</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Arrive 30 minutes before the event starts</li>
              <li>• Bring a valid ID for verification</li>
              <li>• Keep this ticket accessible on your phone</li>
              <li>• Contact support if you need assistance</li>
            </ul>
          </div>

          <div className="flex gap-3">
            <Button className="flex-1" onClick={() => window.print()}>
              <Download className="w-4 h-4 mr-2" />
              Download/Print
            </Button>
            <Button variant="outline" className="flex-1 bg-transparent" asChild>
              <a href={`mailto:support@eventtickets.com?subject=Ticket Support - ${ticket.id}`}>Contact Support</a>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="text-center text-sm text-muted-foreground">
        <p>Ticket ID: {ticket.id}</p>
        <p>Purchased on {new Date(ticket.created_at).toLocaleDateString()}</p>
      </div>
    </div>
  )
}
