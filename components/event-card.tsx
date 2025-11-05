import type { Event } from "@/lib/types"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, Users } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

interface EventCardProps {
  event: Event
}

export function EventCard({ event }: EventCardProps) {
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

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-border bg-card overflow-hidden">
      <div className="relative h-48 overflow-hidden">
        <Image
          src={event.image_url || "/placeholder.svg?height=200&width=400&query=event"}
          alt={event.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-4 right-4">
          <Badge variant="secondary" className="bg-background/90 text-foreground">
            {event.available_tickets} left
          </Badge>
        </div>
      </div>

      <CardHeader className="pb-3">
        <h3 className="text-xl font-bold text-balance group-hover:text-primary transition-colors">{event.title}</h3>
        <p className="text-muted-foreground text-sm line-clamp-2 text-pretty">{event.description}</p>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center text-sm text-muted-foreground">
          <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
          <div>
            <div>{formattedDate}</div>
            <div className="text-xs">{formattedTime}</div>
          </div>
        </div>

        <div className="flex items-center text-sm text-muted-foreground">
          <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
          <span className="line-clamp-1">{event.location}</span>
        </div>

        <div className="flex items-center text-sm text-muted-foreground">
          <Users className="w-4 h-4 mr-2 flex-shrink-0" />
          <span>{event.total_tickets - event.available_tickets} attending</span>
        </div>
      </CardContent>

      <CardFooter className="pt-0 flex items-center justify-between">
        <div className="text-2xl font-bold text-primary">{formatPrice(event.ticket_price)}</div>
        <Button asChild className="ml-4">
          <Link href={`/events/${event.id}`}>Get Tickets</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
