import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { TicketValidator } from "@/components/ticket-validator"

export default async function ValidatePage() {
  const cookieStore = await cookies()
  const adminSession = cookieStore.get("admin_session")

  if (!adminSession || adminSession.value !== "authenticated") {
    redirect("/admin")
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center">
          <h1 className="text-2xl font-bold">Ticket Validation</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <TicketValidator />
      </main>
    </div>
  )
}
