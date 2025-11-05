import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"


// Dynamic configuration for server-side rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()

    // Clear admin session cookie
    cookieStore.delete("admin_session")

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Admin logout error:", error)
    return NextResponse.json({ error: "Logout failed" }, { status: 500 })
  }
}
