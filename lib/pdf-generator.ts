import { jsPDF } from "jspdf"
import QRCode from "qrcode"

export async function generateTicketPDF(ticket: any, event: any): Promise<Buffer> {
  // Generate QR code data
  const qrCodeData = `${process.env.NEXT_PUBLIC_BASE_URL}/validate?ticket=${ticket.id}`
  const qrCodeDataUrl = await QRCode.toDataURL(qrCodeData)

  // Create PDF
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  })

  // Background color
  doc.setFillColor(245, 245, 245)
  doc.rect(0, 0, 210, 297, "F")

  // Main container
  doc.setDrawColor(102, 126, 234)
  doc.setLineWidth(0.5)
  doc.rect(10, 10, 190, 277)

  // Header section
  doc.setFillColor(102, 126, 234)
  doc.rect(10, 10, 190, 40, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(24)
  doc.setFont("helvetica", "bold")
  doc.text("E-TICKET", 20, 35)

  // Event title
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(18)
  doc.setFont("helvetica", "bold")
  const titleX = 20
  const titleWidth = 150
  const titleLines = doc.splitTextToSize(event.title, titleWidth)
  doc.text(titleLines, titleX, 60)

  // Event details section
  let yPosition = 80
  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")

  const details = [
    { label: "Date", value: new Date(event.date).toLocaleDateString() },
    { label: "Location", value: event.location },
    { label: "Attendee", value: ticket.attendee_name },
    { label: "Email", value: ticket.attendee_email },
    { label: "Ticket Number", value: ticket.qr_code || `EVT-${ticket.id.slice(-8).toUpperCase()}` },
  ]

  details.forEach(({ label, value }) => {
    doc.setFont("helvetica", "bold")
    doc.setTextColor(102, 126, 234)
    doc.text(`${label}:`, 20, yPosition)

    doc.setFont("helvetica", "normal")
    doc.setTextColor(0, 0, 0)
    doc.text(value, 60, yPosition)

    yPosition += 10
  })

  // QR Code section
  yPosition += 15
  doc.text("Scan for Entry:", 20, yPosition)
  yPosition += 10

  // Add QR code image
  doc.addImage(qrCodeDataUrl, "PNG", 20, yPosition, 50, 50)

  // Footer section
  doc.setFontSize(9)
  doc.setTextColor(150, 150, 150)
  yPosition += 60
  doc.text("This ticket is non-transferable and valid only for the specified event.", 20, yPosition)
  doc.text("Keep this e-ticket safe and present it at entry.", 20, yPosition + 5)
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, yPosition + 10)

  return Buffer.from(doc.output("arraybuffer"))
}
