"use client"

import { useState, useEffect } from "react"
import type { Event, Ticket } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Users, DollarSign, TrendingUp, LogOut, Download, Eye, Edit, QrCode, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { EventFormModal } from "@/components/event-form-modal"
import { toast } from "sonner"
import { AlertCircle, CheckCircle2, X } from "lucide-react"

interface AdminDashboardProps {
  events: Event[]
  tickets: (Ticket & { event: { title: string } })[]
  totalRevenue: number
}

export function AdminDashboard({
  events: initialEvents,
  tickets: initialTickets,
  totalRevenue: initialRevenue,
}: AdminDashboardProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("overview")
  const [events, setEvents] = useState(initialEvents)
  const [tickets, setTickets] = useState(initialTickets)
  const [totalRevenue, setTotalRevenue] = useState(initialRevenue)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [actionState, setActionState] = useState<{
    type: "success" | "error" | null
    message: string
  }>({ type: null, message: "" })

  useEffect(() => {
    const channel = window.supabase?.channel("admin-realtime")
    if (!channel) return

    channel
      .on("postgres_changes", { event: "*", schema: "public", table: "events" }, () => {
        fetchDashboardData()
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "tickets" }, () => {
        fetchDashboardData()
      })
      .subscribe()

    return () => {
      channel.unsubscribe()
    }
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch("/api/admin/dashboard-data")
      if (response.ok) {
        const data = await response.json()
        setEvents(data.events)
        setTickets(data.tickets)
        setTotalRevenue(data.totalRevenue)
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
    }
  }

  const handleCreateEvent = () => {
    setSelectedEvent(null)
    setIsFormModalOpen(true)
  }

  const handleEditEvent = (event: Event) => {
    setSelectedEvent(event)
    setIsFormModalOpen(true)
  }

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm("Are you sure you want to delete this event? This action cannot be undone.")) {
      return
    }

    try {
      setIsLoading(true)
      const response = await fetch(`/api/admin/events?id=${eventId}`, {
        method: "DELETE",
      })

      validateResponse(response)

      setEvents(events.filter((e) => e.id !== eventId))
      setActionState({
        type: "success",
        message: "Event deleted successfully",
      })
      toast.success("Event deleted successfully")

      alert("Event deleted successfully")
    } catch (error) {
      setActionState({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to delete event",
      })
      toast.error(error instanceof Error ? error.message : "Failed to delete event")
      alert(error instanceof Error ? error.message : "Failed to delete event")
    } finally {
      setIsLoading(false)
    }
  }

  const handleFormSubmit = async (formData: Partial<Event>) => {
    try {
      setIsLoading(true)

      const method = formData.id ? "PUT" : "POST"
      const body = formData.id
        ? formData
        : {
            title: formData.title,
            description: formData.description,
            date: formData.date,
            location: formData.location,
            ticket_price: formData.ticket_price,
            total_tickets: formData.total_tickets,
            image_url: formData.image_url,
          }

      const response = await fetch("/api/admin/events", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      validateResponse(response)

      const data = await response.json()

      setIsLoading(false)

      if (formData.id) {
        setEvents(events.map((e) => (e.id === formData.id ? data.event : e)))
        setActionState({
          type: "success",
          message: "Event updated successfully",
        })
        toast.success("Event updated successfully")
      } else {
        setEvents([...events, data.event])
        setActionState({
          type: "success",
          message: "Event created successfully",
        })
        toast.success("Event created successfully")
      }

      setIsFormModalOpen(false)
    } catch (error) {
      console.error("[v0] Form submission error:", error)
      setActionState({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to save event",
      })
      toast.error(error instanceof Error ? error.message : "Failed to save event")
    } finally {
      setIsLoading(false)
    }
  }

  const handleExportCSV = async () => {
    try {
      const response = await fetch("/api/admin/export-csv")
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        const fileName = `attendees-${new Date().toISOString().split("T")[0]}.csv`
        a.download = fileName
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)

        toast.success(`Downloaded ${fileName}`)
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || "Export failed")
      }
    } catch (error) {
      setActionState({
        type: "error",
        message: error instanceof Error ? error.message : "Export failed",
      })
      toast.error(error instanceof Error ? error.message : "Export failed")
      console.error("Export failed:", error)
    }
  }

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" })
    router.push("/admin")
  }

  const validateResponse = (response: Response) => {
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`)
    }
    const contentType = response.headers.get("content-type")
    if (!contentType || !contentType.includes("application/json")) {
      throw new Error(`Expected JSON response but received ${contentType}`)
    }
    return response
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(price)
  }

  const totalTicketsSold = tickets.length
  const totalEvents = events.length
  const averageTicketPrice = totalTicketsSold > 0 ? totalRevenue / totalTicketsSold : 0

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <div className="flex items-center gap-3">
            <Button variant="outline" asChild disabled={isLoading}>
              <Link href="/admin/validate">
                <QrCode className="w-4 h-4 mr-2" />
                Validate Tickets
              </Link>
            </Button>
            <Button variant="outline" onClick={handleLogout} disabled={isLoading}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="tickets">Tickets</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatPrice(totalRevenue)}</div>
                  <p className="text-xs text-muted-foreground">+12% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Tickets Sold</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalTicketsSold}</div>
                  <p className="text-xs text-muted-foreground">+8% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Events</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalEvents}</div>
                  <p className="text-xs text-muted-foreground">
                    {events.filter((e) => new Date(e.date) > new Date()).length} upcoming
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg. Ticket Price</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatPrice(averageTicketPrice)}</div>
                  <p className="text-xs text-muted-foreground">+5% from last month</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Ticket Sales</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {tickets.slice(0, 5).map((ticket) => (
                      <div key={ticket.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{ticket.attendee_name}</p>
                          <p className="text-sm text-muted-foreground">{ticket.event.title}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatPrice(ticket.price)}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(ticket.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Upcoming Events</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {events
                      .filter((event) => new Date(event.date) > new Date())
                      .slice(0, 5)
                      .map((event) => (
                        <div key={event.id} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{event.title}</p>
                            <p className="text-sm text-muted-foreground">{new Date(event.date).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline">{event.total_tickets - event.available_tickets} sold</Badge>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="events" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Events Management</h2>
              <Button onClick={handleCreateEvent} disabled={isLoading}>
                {isLoading ? "Please wait..." : "Add New Event"}
              </Button>
            </div>

            <div className="grid gap-6">
              {events.map((event) => (
                <Card key={event.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold mb-2">{event.title}</h3>
                        <p className="text-muted-foreground mb-4 text-pretty">{event.description}</p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Date:</span>
                            <p className="font-medium">{new Date(event.date).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Location:</span>
                            <p className="font-medium">{event.location}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Price:</span>
                            <p className="font-medium">{formatPrice(event.ticket_price)}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Available:</span>
                            <p className="font-medium">
                              {event.available_tickets} / {event.total_tickets}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 ml-4">
                        <Button variant="outline" size="sm" disabled={isLoading}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleEditEvent(event)} disabled={isLoading}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteEvent(event.id)}
                          disabled={isLoading}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="tickets" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Ticket Sales</h2>
              <Button variant="outline" onClick={handleExportCSV} disabled={isLoading}>
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b">
                      <tr className="text-left">
                        <th className="p-4 font-medium">Attendee</th>
                        <th className="p-4 font-medium">Event</th>
                        <th className="p-4 font-medium">Price</th>
                        <th className="p-4 font-medium">Date</th>
                        <th className="p-4 font-medium">Status</th>
                        <th className="p-4 font-medium">Check-in</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tickets.map((ticket) => (
                        <tr key={ticket.id} className="border-b hover:bg-muted/50">
                          <td className="p-4">
                            <div>
                              <p className="font-medium">{ticket.attendee_name}</p>
                              <p className="text-sm text-muted-foreground">{ticket.attendee_email}</p>
                            </div>
                          </td>
                          <td className="p-4">{ticket.event.title}</td>
                          <td className="p-4 font-medium">{formatPrice(ticket.price)}</td>
                          <td className="p-4 text-sm">{new Date(ticket.created_at).toLocaleDateString()}</td>
                          <td className="p-4">
                            <Badge variant={ticket.payment_status === "completed" ? "default" : "secondary"}>
                              {ticket.payment_status}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <Badge variant={ticket.checked_in ? "default" : "outline"}>
                              {ticket.checked_in ? "Checked In" : "Not Checked"}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <h2 className="text-2xl font-bold">Analytics & Reports</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Sales by Event</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {events.map((event) => {
                      const eventTickets = tickets.filter((t) => t.event_id === event.id)
                      const eventRevenue = eventTickets.reduce((sum, t) => sum + t.price, 0)
                      const soldPercentage =
                        ((event.total_tickets - event.available_tickets) / event.total_tickets) * 100

                      return (
                        <div key={event.id} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{event.title}</span>
                            <span>{formatPrice(eventRevenue)}</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div className="bg-primary h-2 rounded-full" style={{ width: `${soldPercentage}%` }} />
                          </div>
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>{event.total_tickets - event.available_tickets} sold</span>
                            <span>{soldPercentage.toFixed(1)}%</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Monthly Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <div className="text-4xl font-bold text-primary mb-2">{formatPrice(totalRevenue)}</div>
                    <p className="text-muted-foreground">Total Revenue This Month</p>
                    <div className="mt-4 text-sm text-green-600">↗ +12% from last month</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <EventFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        event={selectedEvent}
        isLoading={isLoading}
      />

      {actionState.type && (
        <div className="fixed bottom-4 right-4 flex items-center bg-card p-4 rounded-lg shadow-lg">
          {actionState.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <span>{actionState.message}</span>
          <button
            className="ml-2 rounded-lg p-1 hover:bg-red-600/20"
            onClick={() => setActionState({ type: null, message: "" })}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}
