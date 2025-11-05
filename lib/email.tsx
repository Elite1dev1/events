import { Resend } from "resend"
import { generateTicketPDF } from "./pdf-generator"

const resend = new Resend(process.env.RESEND_API_KEY)

export interface EmailData {
  to: string
  subject: string
  html: string
  attachments?: Array<{
    filename: string
    content: Buffer
  }>
}

export async function sendEmail({ to, subject, html, attachments }: EmailData) {
  try {
    const result = await resend.emails.send({
      from: "noreply@eventtickets.com",
      to,
      subject,
      html,
      ...(attachments && { attachments }),
    })

    if (result.error) {
      console.error("Email sending error:", result.error)
      throw new Error("Failed to send email")
    }

    return result
  } catch (error) {
    console.error("Email service error:", error)
    throw error
  }
}

export async function generateTicketConfirmationEmail(ticket: any): Promise<EmailData> {
  const ticketNumber = `EVT-${Math.random().toString(36).substring(2, 9).toUpperCase()}`
  const event = ticket.event || {}
  const whatsappLink = event.whatsapp_group_url || "https://chat.whatsapp.com/example"

  let attachments: Array<{ filename: string; content: Buffer }> | undefined
  try {
    const pdfBuffer = await generateTicketPDF(ticket, event)
    attachments = [
      {
        filename: `ticket-${ticket.id.slice(-8)}.pdf`,
        content: pdfBuffer,
      },
    ]
  } catch (error) {
    console.error("Failed to generate PDF:", error)
    // Continue without PDF if generation fails
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 20px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
          .content { padding: 40px 20px; }
          .ticket-info { background-color: #f9fafb; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #667eea; }
          .ticket-number { font-size: 24px; font-weight: 700; color: #667eea; margin: 10px 0; }
          .event-details { margin: 20px 0; }
          .event-details p { margin: 8px 0; color: #374151; }
          .event-details strong { color: #1f2937; }
          .action-buttons { display: flex; gap: 10px; margin: 30px 0; flex-wrap: wrap; }
          .btn { display: inline-block; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; text-align: center; }
          .btn-primary { background-color: #667eea; color: white; }
          .btn-secondary { background-color: #f3f4f6; color: #374151; border: 1px solid #d1d5db; }
          .btn:hover { opacity: 0.9; }
          .footer { background-color: #f9fafb; padding: 20px; text-align: center; color: #6b7280; font-size: 12px; border-top: 1px solid #e5e7eb; }
          .qr-section { text-align: center; margin: 20px 0; }
          .qr-section img { max-width: 200px; height: auto; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎫 Your Ticket is Ready!</h1>
            <p>Thank you for your purchase</p>
          </div>
          
          <div class="content">
            <p>Hi ${ticket.attendee_name},</p>
            
            <p>We're excited to have you at <strong>${event.title}</strong>! Your e-ticket has been generated and is attached to this email.</p>
            
            <div class="ticket-info">
              <p style="color: #6b7280; margin: 0 0 10px 0;">Ticket Number</p>
              <div class="ticket-number">${ticketNumber}</div>
              
              <div class="event-details">
                <p><strong>Event:</strong> ${event.title}</p>
                <p><strong>Date:</strong> ${event.date ? new Date(event.date).toLocaleDateString("en-NG", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) : "TBD"}</p>
                <p><strong>Location:</strong> ${event.location || "To be confirmed"}</p>
                <p><strong>Attendee:</strong> ${ticket.attendee_name}</p>
              </div>
            </div>

            <div class="action-buttons">
              <a href="${process.env.NEXT_PUBLIC_BASE_URL}/tickets/${ticket.id}" class="btn btn-primary">View Ticket Online</a>
              <a href="${whatsappLink}" class="btn btn-secondary">Join WhatsApp Group</a>
            </div>

            <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 0; color: #92400e;"><strong>Important:</strong> Your PDF ticket is attached to this email. Please download and save it, or use the link above to view it online. Have your ticket number ready at the event entrance.</p>
            </div>

            <h3 style="margin-top: 30px;">Event Details</h3>
            <p>${event.description || ""}</p>

            <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
              If you have any questions, please reply to this email or contact us at support@eventtickets.com
            </p>
          </div>

          <div class="footer">
            <p>© 2025 EventTickets. All rights reserved.</p>
            <p>You received this email because you purchased a ticket. <a href="#" style="color: #667eea;">Unsubscribe</a></p>
          </div>
        </div>
      </body>
    </html>
  `

  return {
    to: ticket.attendee_email,
    subject: `Your Ticket Confirmation for ${event.title} - ${ticketNumber}`,
    html,
    attachments,
  }
}
