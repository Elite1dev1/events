import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"


// Dynamic configuration for server-side rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: events, error } = await supabase.from("events").select("*").order("date", { ascending: true })

    if (error) {
      console.error("[v0] Error fetching events:", error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(events || [])
  } catch (error) {
    console.error("[v0] Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
