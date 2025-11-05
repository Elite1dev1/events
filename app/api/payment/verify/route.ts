import { createClient } from "@/lib/supabase/server"
import { sendEmail, generateTicketConfirmationEmail } from "@/lib/email"
import { type NextRequest, NextResponse } from "next/server"


// Dynamic configuration for server-side rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { reference } = body

    // Verify payment with Paystack
    const paystackResponse = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      },
    })

    if (!paystackResponse.ok) {
      throw new Error("Failed to verify payment")
    }

    const data = await paystackResponse.json()

    if (data.data.status === "success") {
      const supabase = await createClient()
      const ticket_id = data.data.metadata.ticket_id

      // Update ticket payment status
      const { error: updateError } = await supabase
        .from("tickets")
        .update({
          payment_status: "completed",
          payment_reference: reference,
          qr_code: `TICKET-${ticket_id.slice(-8).toUpperCase()}-${Date.now().toString().slice(-6)}`,
        })
        .eq("id", ticket_id)

      if (updateError) {
        console.error("Failed to update ticket:", updateError)
        return NextResponse.json({ error: "Failed to update ticket" }, { status: 500 })
      }

      // Get ticket with event details for email
      const { data: ticketWithEvent, error: fetchError } = await supabase
        .from("tickets")
        .select(`
          *,
          event:events(*)
        `)
        .eq("id", ticket_id)
        .single()

      if (fetchError) {
        console.error("Failed to fetch ticket details:", fetchError)
      } else {
        try {
          const emailData = await generateTicketConfirmationEmail(ticketWithEvent)
          await sendEmail(emailData)
        } catch (emailError) {
          console.error("Failed to send confirmation email:", emailError)
          // Don't fail the payment verification if email fails
        }
      }

      // Update event available tickets
      const { data: ticket } = await supabase.from("tickets").select("event_id").eq("id", ticket_id).single()

      if (ticket) {
        await supabase.rpc("decrement_available_tickets", {
          event_id: ticket.event_id,
          quantity: 1,
        })
      }

      return NextResponse.json({ status: "success", ticket_id })
    }

    return NextResponse.json({ status: "failed" })
  } catch (error) {
    console.error("Payment verification error:", error)
    return NextResponse.json({ error: "Failed to verify payment" }, { status: 500 })
  }
}
