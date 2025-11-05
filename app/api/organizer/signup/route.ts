import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import * as bcrypt from "bcryptjs"


// Dynamic configuration for server-side rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = await createClient()

    // Check if organizer already exists
    const { data: existingOrganzier } = await supabase.from("organizers").select("email").eq("email", email).single()

    if (existingOrganzier) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)

    // Create organizer
    const { data: organizer, error: createError } = await supabase
      .from("organizers")
      .insert([{ name, email, password_hash: passwordHash }])
      .select()
      .single()

    if (createError || !organizer) {
      return NextResponse.json({ error: "Failed to create organizer account" }, { status: 500 })
    }

    // Create session token
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")

    const { error: sessionError } = await supabase.from("organizer_sessions").insert([
      {
        organizer_id: organizer.id,
        token,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ])

    if (sessionError) {
      return NextResponse.json({ error: "Failed to create session" }, { status: 500 })
    }

    // Set session cookie
    const response = NextResponse.json({ success: true, organizer })
    response.cookies.set("organizer_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
    })

    return response
  } catch (error) {
    console.error("Signup error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
