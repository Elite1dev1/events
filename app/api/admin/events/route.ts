import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"


// Dynamic configuration for server-side rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    const { title, description, date, location, ticket_price, total_tickets, image_url } = body

    if (!title || !date || !location || !ticket_price || !total_tickets) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { data, error } = await supabase
      .from("events")
      .insert({
        title,
        description,
        date,
        location,
        ticket_price: Number.parseFloat(ticket_price),
        total_tickets: Number.parseInt(total_tickets),
        available_tickets: Number.parseInt(total_tickets),
        image_url: image_url || "/community-event.png",
      })
      .select()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data[0], { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    const { id, title, description, date, location, ticket_price, total_tickets, image_url } = body

    if (!id || !title || !date || !location || !ticket_price || !total_tickets) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { data: existingEvent, error: fetchError } = await supabase
      .from("events")
      .select("available_tickets, total_tickets")
      .eq("id", id)
      .single()

    if (fetchError) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    const soldTickets = existingEvent.total_tickets - existingEvent.available_tickets
    const newAvailable = Number.parseInt(total_tickets) - soldTickets

    const { data, error } = await supabase
      .from("events")
      .update({
        title,
        description,
        date,
        location,
        ticket_price: Number.parseFloat(ticket_price),
        total_tickets: Number.parseInt(total_tickets),
        available_tickets: newAvailable,
        image_url: image_url || "/community-event.png",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data[0], { status: 200 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Event ID is required" }, { status: 400 })
    }

    const { data: event, error: fetchError } = await supabase
      .from("events")
      .select("available_tickets, total_tickets")
      .eq("id", id)
      .single()

    if (fetchError) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    const soldTickets = event.total_tickets - event.available_tickets
    if (soldTickets > 0) {
      return NextResponse.json({ error: "Cannot delete events with sold tickets" }, { status: 400 })
    }

    const { error } = await supabase.from("events").delete().eq("id", id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ message: "Event deleted successfully" }, { status: 200 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
