export interface Event {
  id: string
  organizer_id: string
  title: string
  description: string | null
  date: string
  location: string
  image_url: string | null
  ticket_price: number
  total_tickets: number
  available_tickets: number
  whatsapp_group_url: string | null
  created_at: string
  updated_at: string
}

export interface Ticket {
  id: string
  event_id: string
  attendee_name: string
  attendee_email: string
  attendee_phone: string | null
  ticket_type: string
  price: number
  payment_status: string
  payment_reference: string | null
  qr_code: string | null
  checked_in: boolean
  checked_in_at: string | null
  created_at: string
}

export interface AdminUser {
  id: string
  email: string
  name: string
  role: string
  created_at: string
}

export interface TicketFormData {
  attendee_name: string
  attendee_email: string
  attendee_phone: string
  quantity: number
}

export interface Organizer {
  id: string
  email: string
  name: string
  password_hash: string
  created_at: string
  updated_at: string
}

export interface OrganizerSession {
  id: string
  organizer_id: string
  token: string
  created_at: string
  expires_at: string
}
