import { createClient } from "@/lib/supabase/server"
import { sendEmail } from "@/lib/email"
import { type NextRequest, NextResponse } from "next/server"
import crypto from "crypto"


// Dynamic configuration for server-side rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

type TicketWithEvent = {
  id: string;
  event_id: string;
  attendee_name: string;
  attendee_email: string;
  ticket_type: string;
  price: number;
  payment_reference: string;
  event: {
    title: string;
    date: string;
    location: string;
  }[];
}

function generateTicketConfirmationEmail(ticket: TicketWithEvent) {
  const eventDate = new Date(ticket.event[0].date).toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .ticket { border: 2px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0; background: #f8fafc; }
        .ticket-header { text-align: center; margin-bottom: 20px; }
        .ticket-details { margin: 15px 0; }
        .ticket-detail { margin: 10px 0; }
        .highlight { font-weight: bold; color: #2563eb; }
        .footer { margin-top: 30px; text-align: center; font-size: 14px; color: #64748b; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Your Ticket Confirmation</h1>
        <p>Thank you for your purchase! Here are your ticket details.</p>
      </div>
      
      <div class="ticket">
        <div class="ticket-header">
          <h2>${ticket.event[0]?.title || 'Event'}</h2>
          <p>E-Ticket</p>
        </div>
        
        <div class="ticket-details">
          <div class="ticket-detail">
            <span class="highlight">Attendee:</span> ${ticket.attendee_name}
          </div>
          <div class="ticket-detail">
            <span class="highlight">Ticket Type:</span> ${ticket.ticket_type}
          </div>
          <div class="ticket-detail">
            <span class="highlight">Order Reference:</span> ${ticket.payment_reference}
          </div>
          <div class="ticket-detail">
            <span class="highlight">Event Date:</span> ${eventDate}
          </div>
          <div class="ticket-detail">
            <span class="highlight">Venue:</span> ${ticket.event[0]?.location || 'TBD'}
          </div>
          <div class="ticket-detail">
            <span class="highlight">Amount Paid:</span> ₦${ticket.price.toLocaleString()}
          </div>
        </div>
        
        <div class="ticket-instructions">
          <h3>Important Information</h3>
          <p>Please present this email (digital or printed) at the event entrance. No QR code is required.</p>
        </div>
      </div>
      
      <div class="footer">
        <p>If you have any questions, please contact our support team.</p>
        <p>© ${new Date().getFullYear()} Event Management System. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;

  return {
    to: ticket.attendee_email,
    subject: `Your Ticket for ${ticket.event[0]?.title || 'Event'}`,
    html: emailHtml,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()

    // Verify webhook signature from Paystack
    const signature = request.headers.get("x-paystack-signature")
    const hash = crypto
      .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY || "")
      .update(body)
      .digest("hex")

    if (hash !== signature) {
      console.error("Invalid webhook signature")
      return NextResponse.json({ status: "invalid signature" }, { status: 401 })
    }

    const data = JSON.parse(body)

    // Only process charge.success events
    if (data.event !== "charge.success") {
      return NextResponse.json({ status: "ok" })
    }

    const chargeData = data.data
    const reference = chargeData.reference
    const metadata = chargeData.metadata

    const supabase = await createClient()
    const ticketId = metadata.ticket_id

    // Create payment record
    const { error: paymentError } = await supabase
      .from("payments")
      .insert({
        ticket_id: ticketId,
        amount: chargeData.amount / 100, // Convert from kobo to naira
        currency: chargeData.currency || 'NGN',
        payment_method: chargeData.channel,
        reference: reference,
        status: 'completed',
        metadata: chargeData
      });

    if (paymentError) {
      console.error("Failed to create payment record:", paymentError);
      return NextResponse.json({ error: "Failed to create payment record" }, { status: 500 });
    }

    // Update ticket payment status
    const { error: updateError } = await supabase
      .from("tickets")
      .update({
        payment_status: "completed",
        payment_reference: reference,
      })
      .eq("id", ticketId)

    if (updateError) {
      console.error("Failed to update ticket:", updateError)
      return NextResponse.json({ error: "Failed to update ticket" }, { status: 500 })
    }

    // Get ticket with event details for email
    const { data: ticketWithEvent, error: fetchError } = await supabase
      .from("tickets")
      .select(
        `
        id,
        event_id,
        attendee_name,
        attendee_email,
        ticket_type,
        price,
        payment_reference,
        event:events(title, date, location)
      `
      )
      .eq("id", ticketId)
      .single()

    if (!fetchError && ticketWithEvent) {
      // Send confirmation email
      try {
        const emailData = generateTicketConfirmationEmail(ticketWithEvent as TicketWithEvent);
        await sendEmail(emailData);
      } catch (emailError) {
        console.error("Failed to send confirmation email:", emailError);
      }

      // Create payment record
      await supabase
        .from('payments')
        .insert({
          ticket_id: ticketId,
          amount: ticketWithEvent.price,
          currency: 'NGN',
          reference: ticketWithEvent.payment_reference,
          status: 'success',
          metadata: {
            event_id: ticketWithEvent.event_id,
            attendee_email: ticketWithEvent.attendee_email,
            ticket_type: ticketWithEvent.ticket_type
          }
        });

      // Update ticket payment status and available tickets in a transaction
      const { error: updateError } = await supabase
        .from('tickets')
        .update({
          payment_status: 'completed',
          status: 'confirmed'
        })
        .eq('id', ticketId);

      if (!updateError) {
        // Only update available tickets if ticket update was successful
        await supabase.rpc("decrement_available_tickets", {
          event_id: ticketWithEvent.event_id,
          quantity: 1,
        });
      }
    }

    return NextResponse.json({ status: "ok" })
  } catch (error) {
    console.error("Webhook processing error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
