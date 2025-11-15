import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createAdminClient } from '@/utils/supabase/admin'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
// ค่านี้เดี๋ยวเราจะได้จาก Step 3
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET! 

export async function POST(request: Request) {
  const body = await request.text()
  const signature = (await headers()).get('stripe-signature') as string

  let event: Stripe.Event

  try {
    if (!webhookSecret) throw new Error('Stripe Webhook Secret is missing')
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (error: any) {
    console.error(`Webhook Error: ${error.message}`)
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const userId = session.metadata?.userId

    if (userId) {
      console.log(`💰 Payment success! Unlocking: ${userId}`)
      const supabaseAdmin = createAdminClient()
      
      // อัปเดต is_premium เป็น true
      await supabaseAdmin
        .from('profiles')
        .update({ is_premium: true })
        .eq('id', userId)
    }
  }

  return NextResponse.json({ received: true })
}