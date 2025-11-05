"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { QrCode, Search, CheckCircle, XCircle, User, Calendar, MapPin, Clock } from "lucide-react"

interface TicketInfo {
  id: string
  attendee_name: string
  attendee_email: string
  attendee_phone: string | null
  qr_code: string | null
  checked_in: boolean
  checked_in_at: string | null
  event: {
    title: string
    date: string
    location: string
  }
}

export function TicketValidator() {
  const [ticketCode, setTicketCode] = useState("")
  const [ticketInfo, setTicketInfo] = useState<TicketInfo | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const validateTicket = async () => {
    if (!ticketCode.trim()) {
      setError("Please enter a ticket code or ID")
      return
    }

    setIsLoading(true)
    setError("")
    setSuccess("")
    setTicketInfo(null)

    try {
      const response = await fetch("/api/admin/validate-ticket", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code: ticketCode.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to validate ticket")
      }

      setTicketInfo(data.ticket)
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to validate ticket")
    } finally {
      setIsLoading(false)
    }
  }

  const checkInTicket = async () => {
    if (!ticketInfo) return

    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch("/api/admin/checkin-ticket", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ticket_id: ticketInfo.id }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to check in ticket")
      }

      setTicketInfo({ ...ticketInfo, checked_in: true, checked_in_at: new Date().toISOString() })
      setSuccess("Ticket checked in successfully!")
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to check in ticket")
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setTicketCode("")
    setTicketInfo(null)
    setError("")
    setSuccess("")
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="w-5 h-5" />
            Scan or Enter Ticket Code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="ticket-code">Ticket Code or ID</Label>
            <div className="flex gap-2 mt-1">
              <Input
                id="ticket-code"
                placeholder="Enter QR code or ticket ID"
                value={ticketCode}
                onChange={(e) => setTicketCode(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && validateTicket()}
                className="font-mono"
              />
              <Button onClick={validateTicket} disabled={isLoading}>
                <Search className="w-4 h-4 mr-2" />
                {isLoading ? "Validating..." : "Validate"}
              </Button>
            </div>
          </div>

          {error && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="border-green-500 bg-green-50 text-green-700">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {ticketInfo && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Ticket Details</span>
              <Badge variant={ticketInfo.checked_in ? "default" : "secondary"}>
                {ticketInfo.checked_in ? "Checked In" : "Valid"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-primary" />
                  <div>
                    <div className="font-medium">{ticketInfo.attendee_name}</div>
                    <div className="text-sm text-muted-foreground">{ticketInfo.attendee_email}</div>
                    {ticketInfo.attendee_phone && (
                      <div className="text-sm text-muted-foreground">{ticketInfo.attendee_phone}</div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-primary" />
                  <div>
                    <div className="font-medium">{ticketInfo.event.title}</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(ticketInfo.event.date).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-primary" />
                  <div className="font-medium">{ticketInfo.event.location}</div>
                </div>
              </div>

              <div className="space-y-4">
                {ticketInfo.qr_code && (
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="font-medium mb-2">QR Code</div>
                    <div className="font-mono text-lg font-bold bg-background px-4 py-2 rounded border">
                      {ticketInfo.qr_code}
                    </div>
                  </div>
                )}

                {ticketInfo.checked_in && ticketInfo.checked_in_at && (
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-green-500" />
                    <div>
                      <div className="font-medium text-green-700">Checked In</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(ticketInfo.checked_in_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t">
              {!ticketInfo.checked_in ? (
                <Button onClick={checkInTicket} disabled={isLoading} className="flex-1">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {isLoading ? "Checking In..." : "Check In Attendee"}
                </Button>
              ) : (
                <div className="flex-1 text-center py-2 text-green-600 font-medium">✓ Already Checked In</div>
              )}
              <Button variant="outline" onClick={resetForm}>
                Scan Next Ticket
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Quick Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Scan the QR code from the attendee's ticket or email</p>
            <p>• Alternatively, manually enter the ticket ID</p>
            <p>• Verify the attendee's identity matches the ticket</p>
            <p>• Click "Check In Attendee" to mark them as present</p>
            <p>• Each ticket can only be checked in once</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
