import { type NextRequest, NextResponse } from "next/server"


// Dynamic configuration for server-side rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, amount, ticket_id, event_title } = body

    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY
    const paystackPublicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY

    if (!paystackSecretKey || !paystackPublicKey) {
      throw new Error("Missing Paystack API keys")
    }

    // Initialize Paystack payment
    const paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount,
        reference: `ticket_${ticket_id}_${Date.now()}`,
        callback_url: `${process.env.NEXT_PUBLIC_BASE_URL}/payment/callback`,
        metadata: {
          ticket_id,
          event_title,
        },
      }),
    })

    if (!paystackResponse.ok) {
      const errorData = await paystackResponse.json()
      console.error("Paystack error:", errorData)
      throw new Error("Failed to initialize payment")
    }

    const data = await paystackResponse.json()

    return NextResponse.json({
      public_key: paystackPublicKey,
      reference: data.data.reference,
      authorization_url: data.data.authorization_url, // Keep for backward compatibility
    })
  } catch (error) {
    console.error("Payment initialization error:", error)
    return NextResponse.json({ error: "Failed to initialize payment" }, { status: 500 })
  }
}
