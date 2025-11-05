import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"


// Dynamic configuration for server-side rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { event_id, attendee_name, attendee_email, attendee_phone, quantity, price } = body

    const supabase = await createClient()

    // Check if event has enough available tickets
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("available_tickets")
      .eq("id", event_id)
      .single()

    if (eventError || !event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    if (event.available_tickets < quantity) {
      return NextResponse.json({ error: "Not enough tickets available" }, { status: 400 })
    }

    // Create ticket record
    const { data: ticket, error: ticketError } = await supabase
      .from("tickets")
      .insert({
        event_id,
        attendee_name,
        attendee_email,
        attendee_phone,
        ticket_type: "regular",
        price,
        payment_status: "pending",
      })
      .select()
      .single()

    if (ticketError) {
      console.error("Ticket creation error:", ticketError)
      return NextResponse.json({ error: "Failed to create ticket" }, { status: 500 })
    }

    return NextResponse.json({ ticket_id: ticket.id })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
