import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'

// เริ่มต้น Stripe ด้วย Secret Key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: Request) {
  // 1. สร้าง Supabase Client (ต้องมี await)
  const supabase = await createClient()
  
  // 2. เช็คว่า User ล็อกอินจริงไหม
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // 3. สร้าง Link จ่ายเงิน (Checkout Session)
    const session = await stripe.checkout.sessions.create({
      // 👇 เพิ่ม 'promptpay' ตรงนี้ครับ!
      payment_method_types: ['card', 'promptpay'], 
      
      line_items: [
        {
          price_data: {
            currency: 'thb',
            product_data: {
              name: 'Unlock Premium Profile',
              description: 'สร้างโปรไฟล์ไม่จำกัด + Analytics',
            },
            unit_amount: 4900, // 4900 สตางค์ = 49.00 บาท
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard?canceled=true`,
      metadata: {
        userId: user.id, // แปะ ID ลูกค้าไปด้วย (สำคัญมาก)
      },
    })

    return NextResponse.json({ url: session.url })
  } catch (error: any) {
    console.error('Stripe Error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}