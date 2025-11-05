import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { EventDetails } from "@/components/event-details"
import { TicketPurchase } from "@/components/ticket-purchase"
import { Header } from "@/components/header"

interface EventPageProps {
  params: Promise<{ id: string }>
}

export default async function EventPage({ params }: EventPageProps) {
  try {
    const { id } = await params

    if (!id || typeof id !== "string") {
      notFound()
    }

    const supabase = await createClient()

    const { data: event, error } = await supabase.from("events").select("*").eq("id", id).single()

    if (error) {
      console.error("[v0] Supabase query error:", error)
      notFound()
    }

    if (!event) {
      console.error("[v0] Event not found for ID:", id)
      notFound()
    }

    return (
      <div className="min-h-screen bg-background">
        <Header />

        <main className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <EventDetails event={event} />
            </div>
            <div className="lg:col-span-1">
              <TicketPurchase event={event} />
            </div>
          </div>
        </main>
      </div>
    )
  } catch (error) {
    console.error("[v0] Event page error:", error)
    notFound()
  }
}
