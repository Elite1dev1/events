import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { TicketDisplay } from "@/components/ticket-display"
import { Header } from "@/components/header"

interface TicketPageProps {
  params: Promise<{ id: string }>
}

export default async function TicketPage({ params }: TicketPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: ticket, error } = await supabase
    .from("tickets")
    .select(`
      *,
      event:events(*)
    `)
    .eq("id", id)
    .single()

  if (error || !ticket) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <TicketDisplay ticket={ticket} />
      </main>
    </div>
  )
}
