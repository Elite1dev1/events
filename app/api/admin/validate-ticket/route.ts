import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"


// Dynamic configuration for server-side rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request: NextRequest) {
  try {
    // Check admin authentication
    const cookieStore = await cookies()
    const adminSession = cookieStore.get("admin_session")

    if (!adminSession || adminSession.value !== "authenticated") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { code } = body

    if (!code) {
      return NextResponse.json({ error: "Ticket code is required" }, { status: 400 })
    }

    const supabase = await createClient()

    // Try to find ticket by QR code or ID
    let query = supabase
      .from("tickets")
      .select(`
        *,
        event:events(title, date, location)
      `)
      .eq("payment_status", "completed")

    // Check if it's a QR code or ticket ID
    if (code.startsWith("TICKET-")) {
      query = query.eq("qr_code", code)
    } else {
      query = query.eq("id", code)
    }

    const { data: ticket, error } = await query.single()

    if (error || !ticket) {
      return NextResponse.json({ error: "Invalid ticket code or ticket not found" }, { status: 404 })
    }

    // Check if ticket is for a future event
    const eventDate = new Date(ticket.event.date)
    const now = new Date()
    const eventDay = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate())
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    if (eventDay > today) {
      return NextResponse.json({ error: "This ticket is for a future event" }, { status: 400 })
    }

    return NextResponse.json({ ticket })
  } catch (error) {
    console.error("Ticket validation error:", error)
    return NextResponse.json({ error: "Failed to validate ticket" }, { status: 500 })
  }
}
