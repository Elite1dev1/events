import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"


// Dynamic configuration for server-side rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const cookieStore = await cookies()
    const adminSession = cookieStore.get("admin_session")

    if (!adminSession || adminSession.value !== "authenticated") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()

    // Fetch all completed tickets
    const { data: tickets, error } = await supabase
      .from("tickets")
      .select(
        `
        id,
        attendee_name,
        attendee_email,
        price,
        payment_status,
        checked_in,
        created_at,
        event:events(title)
      `,
      )
      .eq("payment_status", "completed")
      .order("created_at", { ascending: false })

    if (error) {
      throw error
    }

    // Convert to CSV
    const csvHeader = "Ticket ID,Attendee Name,Email,Event,Price (₦),Status,Check-in,Date\n"
    const csvRows = tickets
      .map(
        (ticket: any) =>
          `"${ticket.id}","${ticket.attendee_name}","${ticket.attendee_email}","${ticket.event.title}","${ticket.price}","${ticket.payment_status}","${ticket.checked_in ? "Yes" : "No"}","${new Date(ticket.created_at).toLocaleDateString()}"`,
      )
      .join("\n")

    const csv = csvHeader + csvRows

    // Return CSV file
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": "attachment; filename=attendees.csv",
      },
    })
  } catch (error) {
    console.error("Export error:", error)
    return NextResponse.json({ error: "Failed to export data" }, { status: 500 })
  }
}
