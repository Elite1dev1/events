import type { Event } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, Clock, Users } from "lucide-react"
import Image from "next/image"

interface EventDetailsProps {
  event: Event
}

export function EventDetails({ event }: EventDetailsProps) {
  const eventDate = new Date(event.date)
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

  return (
    <div className="space-y-6">
      <div className="relative h-64 md:h-96 rounded-lg overflow-hidden">
        <Image
          src={event.image_url || "/placeholder.svg?height=400&width=800&query=event"}
          alt={event.title}
          fill
          className="object-cover"
        />
        <div className="absolute top-4 right-4">
          <Badge variant="secondary" className="bg-background/90 text-foreground">
            {event.available_tickets} tickets left
          </Badge>
        </div>
      </div>

      <div>
        <h1 className="text-4xl font-bold text-balance mb-4">{event.title}</h1>
        <p className="text-lg text-muted-foreground text-pretty">{event.description}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Event Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center text-sm">
            <Calendar className="w-5 h-5 mr-3 text-primary" />
            <div>
              <div className="font-medium">{formattedDate}</div>
              <div className="text-muted-foreground">{formattedTime}</div>
            </div>
          </div>

          <div className="flex items-center text-sm">
            <MapPin className="w-5 h-5 mr-3 text-primary" />
            <span>{event.location}</span>
          </div>

          <div className="flex items-center text-sm">
            <Users className="w-5 h-5 mr-3 text-primary" />
            <span>{event.total_tickets - event.available_tickets} people attending</span>
          </div>

          <div className="flex items-center text-sm">
            <Clock className="w-5 h-5 mr-3 text-primary" />
            <span>Doors open 30 minutes before event</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About This Event</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-pretty">
            Join us for an unforgettable experience! This event brings together industry leaders, innovators, and
            enthusiasts for a day of learning, networking, and inspiration. Don't miss out on this opportunity to
            connect with like-minded individuals and discover the latest trends and insights.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
