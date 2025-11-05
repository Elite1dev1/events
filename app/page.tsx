"use client"

import { useEffect, useState } from "react"
import type { Event } from "@/lib/types"
import { EventCard } from "@/components/event-card"
import { Header } from "@/components/header"
import { Hero } from "@/components/hero"

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch("/api/events")
        if (response.ok) {
          const data = await response.json()
          setEvents(data)
        }
      } catch (error) {
        console.error("[v0] Error fetching events:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchEvents()

    const channel = window.supabase?.channel("public-events")
    if (channel) {
      channel
        .on("postgres_changes", { event: "*", schema: "public", table: "events" }, () => {
          fetchEvents()
        })
        .subscribe()

      return () => {
        channel.unsubscribe()
      }
    }
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />

      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-balance mb-4">Upcoming Events</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            Discover and book tickets for the most exciting events in Lagos. From tech conferences to music festivals,
            find your next experience.
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">Loading events...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events?.map((event: Event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}

        {!isLoading && (!events || events.length === 0) && (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">No events available at the moment. Check back soon!</p>
          </div>
        )}
      </main>
    </div>
  )
}
