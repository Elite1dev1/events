import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"


// Dynamic configuration for server-side rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const cookieStore = await cookies()
    const organizerToken = cookieStore.get("organizer_token")

    if (!organizerToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()

    // Get organizer from session
    const { data: session } = await supabase
      .from("organizer_sessions")
      .select("organizer_id")
      .eq("token", organizerToken.value)
      .single()

    if (!session) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 })
    }

    // Fetch organizer's events
    const { data: events, error } = await supabase
      .from("events")
      .select("*")
      .eq("organizer_id", session.organizer_id)
      .order("date", { ascending: true })

    if (error) throw error

    return NextResponse.json({ events })
  } catch (error) {
    console.error("Events fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 })
  }
}
