import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  // 1. สร้าง Response เริ่มต้น
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          // อัปเดต cookies ใน request
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          
          // สร้าง response ใหม่เพื่ออัปเดต cookies ส่งกลับไปให้ browser
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // 2. เช็ค User ปัจจุบัน
  // (สำคัญ: ต้องเรียก getUser เพื่อให้ Supabase อัปเดต Token ถ้ามันใกล้หมดอายุ)
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // 🛡️ PROTECTED ROUTES LOGIC (โซนห้ามเข้า)
  
  // กฎข้อที่ 1: ถ้าไม่มี User และพยายามเข้าหน้า dashboard -> ดีดไปหน้า login
  if (!user && request.nextUrl.pathname.startsWith('/dashboard')) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // กฎข้อที่ 2: ถ้ามี User อยู่แล้ว แต่พยายามเข้าหน้า login -> ดีดไปหน้า dashboard เลย (ไม่ต้องล็อกอินซ้ำ)
  if (user && request.nextUrl.pathname.startsWith('/login')) {
     const url = request.nextUrl.clone()
     url.pathname = '/dashboard'
     return NextResponse.redirect(url)
  }

  return supabaseResponse
}