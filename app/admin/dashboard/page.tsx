import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminDashboard } from "@/components/admin-dashboard"

export default async function DashboardPage() {
  const cookieStore = await cookies()
  const adminSession = cookieStore.get("admin_session")

  if (!adminSession || adminSession.value !== "authenticated") {
    redirect("/admin")
  }

  const supabase = await createClient()

  // Fetch dashboard data
  const [eventsResult, ticketsResult, revenueResult] = await Promise.all([
    supabase.from("events").select("*").order("date", { ascending: true }),
    supabase
      .from("tickets")
      .select(`
      *,
      event:events(title)
    `)
      .eq("payment_status", "completed")
      .order("created_at", { ascending: false }),
    supabase.from("tickets").select("price").eq("payment_status", "completed"),
  ])

  const events = eventsResult.data || []
  const tickets = ticketsResult.data || []
  const totalRevenue = revenueResult.data?.reduce((sum, ticket) => sum + ticket.price, 0) || 0

  return <AdminDashboard events={events} tickets={tickets} totalRevenue={totalRevenue} />
}
