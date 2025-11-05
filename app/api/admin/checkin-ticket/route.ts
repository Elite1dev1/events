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
    const { ticket_id } = body

    if (!ticket_id) {
      return NextResponse.json({ error: "Ticket ID is required" }, { status: 400 })
    }

    const supabase = await createClient()

    // Check if ticket exists and is valid
    const { data: ticket, error: fetchError } = await supabase
      .from("tickets")
      .select("id, checked_in, payment_status")
      .eq("id", ticket_id)
      .eq("payment_status", "completed")
      .single()

    if (fetchError || !ticket) {
      return NextResponse.json({ error: "Ticket not found or invalid" }, { status: 404 })
    }

    if (ticket.checked_in) {
      return NextResponse.json({ error: "Ticket has already been checked in" }, { status: 400 })
    }

    // Check in the ticket
    const { error: updateError } = await supabase
      .from("tickets")
      .update({
        checked_in: true,
        checked_in_at: new Date().toISOString(),
      })
      .eq("id", ticket_id)

    if (updateError) {
      console.error("Failed to check in ticket:", updateError)
      return NextResponse.json({ error: "Failed to check in ticket" }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: "Ticket checked in successfully" })
  } catch (error) {
    console.error("Ticket check-in error:", error)
    return NextResponse.json({ error: "Failed to check in ticket" }, { status: 500 })
  }
}
