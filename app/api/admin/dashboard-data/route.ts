import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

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

    return NextResponse.json({
      events,
      tickets,
      totalRevenue,
    })
  } catch (error) {
    console.error("Dashboard data error:", error)
    return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 })
  }
}
