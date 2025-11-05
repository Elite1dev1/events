"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Event } from "@/lib/types"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface ValidationError {
  field: string
  message: string
}

interface EventFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (event: Partial<Event>) => Promise<void>
  event?: Event | null
  isLoading?: boolean
}

export function EventFormModal({ isOpen, onClose, onSubmit, event, isLoading }: EventFormModalProps) {
  const [formData, setFormData] = useState({
    title: event?.title || "",
    description: event?.description || "",
    date: event ? new Date(event.date).toISOString().slice(0, 16) : "",
    location: event?.location || "",
    ticket_price: event?.ticket_price || "",
    total_tickets: event?.total_tickets || "",
    image_url: event?.image_url || "",
  })

  const [errors, setErrors] = useState<ValidationError[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validateForm = (formData: any): ValidationError[] => {
    const errors: ValidationError[] = []

    console.log("[v0] Validating form data:", formData)

    if (!formData.title?.trim()) errors.push({ field: "title", message: "Event title is required" })
    if (!formData.location?.trim()) errors.push({ field: "location", message: "Location is required" })
    if (!formData.date?.trim()) errors.push({ field: "date", message: "Date and time are required" })

    // Only validate total_tickets for new events
    if (!event && !formData.total_tickets) {
      errors.push({ field: "total_tickets", message: "Total tickets is required" })
    }

    const price = Number(formData.ticket_price)
    if (isNaN(price) || price <= 0) {
      errors.push({ field: "ticket_price", message: "Ticket price must be a valid number" })
    }

    console.log("[v0] Validation errors:", errors)
    return errors
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const validationErrors = validateForm(formData)

    console.log("[v0] Submitting form with data:", formData)

    if (validationErrors.length > 0) {
      console.log("[v0] Validation failed with errors:", validationErrors)
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    setErrors([])

    try {
      const submitData = {
        ...formData,
        // Ensure all form values are properly typed
        total_tickets: event ? event.total_tickets : Number(formData.total_tickets),
        ticket_price: Number(formData.ticket_price),
        id: event?.id,
        type: "event" as const,
      }

      console.log("[v0] Submitting data:", submitData)
      await onSubmit(submitData)
    } catch (error) {
      console.error("[v0] Submit error:", error)
      setErrors([
        {
          field: "general",
          message: "Failed to submit form. Please try again.",
        },
      ])
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setFormData({
      title: "",
      description: "",
      date: "",
      location: "",
      ticket_price: "",
      total_tickets: "",
      image_url: "",
    })
    onClose()
  }

  useEffect(() => {
    if (!isOpen) {
      setErrors([])
    }
  }, [isOpen])

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{event ? "Edit Event" : "Create New Event"}</DialogTitle>
          <DialogDescription>
            {event ? "Update the event details below." : "Fill in the details to create a new event."}
          </DialogDescription>
        </DialogHeader>

        {errors.length > 0 && (
          <div className="fixed top-4 right-4 z-50 w-96">
            {errors.map((error, index) => (
              <div
                key={index}
                className={cn(
                  "mb-2 flex items-center gap-2 rounded-lg p-4 text-white",
                  error.field === "general"
                    ? "bg-red-500"
                    : "bg-background-accent text-foreground border-2 border-foreground",
                )}
              >
                {error.field === "general" ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                <div className="flex-1 space-y-1">
                  {error.field !== "general" && <p className="text-sm font-medium">{error.field.replace("_", " ")}</p>}
                  <p className="text-xs">{error.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Event Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Tech Conference 2024"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location *</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., Lagos Convention Centre"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Date & Time *</Label>
              <Input
                id="date"
                type="datetime-local"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ticket_price">Ticket Price (₦) *</Label>
              <Input
                id="ticket_price"
                type="number"
                value={formData.ticket_price}
                onChange={(e) => setFormData({ ...formData, ticket_price: e.target.value })}
                placeholder="25000"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="total_tickets">Total Tickets *</Label>
              <Input
                id="total_tickets"
                type="number"
                value={formData.total_tickets}
                onChange={(e) => setFormData({ ...formData, total_tickets: e.target.value })}
                placeholder="500"
                required
                disabled={!!event && isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="image_url">Image URL</Label>
              <Input
                id="image_url"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your event..."
              rows={4}
            />
          </div>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : event ? "Update Event" : "Create Event"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
