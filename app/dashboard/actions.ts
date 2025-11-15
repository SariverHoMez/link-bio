'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// 🔍 ฟังก์ชันตรวจสอบและจัดรูปแบบลิงก์
function validateAndFormatUrl(platform: string, input: string) {
  let url = input.trim()
  
  // ถ้าเป็น website ทั่วไป ไม่ต้องเช็คเยอะ
  if (platform === 'generic') {
     return url.startsWith('http') ? url : `https://${url}`
  }

  // เช็คว่า User เผลอกรอก Link เต็มมาหรือเปล่า (ที่มี http หรือ www)
  const isFullUrl = url.startsWith('http') || url.startsWith('www.') || url.includes('.com') || url.includes('.me')

  if (isFullUrl) {
    // ทำให้เป็น URL เต็มยศก่อนเพื่อเช็ค Domain
    if (!url.startsWith('http')) url = `https://${url}`

    try {
      const hostname = new URL(url).hostname.toLowerCase()

      // กฎเหล็กของแต่ละ Platform
      const rules: Record<string, string[]> = {
        facebook: ['facebook.com', 'fb.com'],
        instagram: ['instagram.com'],
        twitter: ['twitter.com', 'x.com'],
        youtube: ['youtube.com', 'youtu.be'],
        tiktok: ['tiktok.com'],
        line: ['line.me']
      }

      // เช็คว่า Domain ตรงกับ Platform ที่เลือกไหม
      const allowedDomains = rules[platform]
      const isMatch = allowedDomains?.some(domain => hostname.includes(domain))

      if (!isMatch) {
        throw new Error(`ลิงก์นี้ไม่ใช่ของ ${platform} กรุณาตรวจสอบใหม่`)
      }

      return url // ถ้าตรงก็ผ่าน

    } catch (e: any) {
       // ถ้า New URL พัง หรือ ติด Error ข้างบน ให้โยน Error กลับไป
       throw new Error(e.message || 'รูปแบบลิงก์ไม่ถูกต้อง')
    }
  }

  // ✅ กรณี User กรอกแค่ ID (ไม่เป็น Link) -> เติมหัวให้เหมือนเดิม
  switch (platform) {
    case 'facebook': return `https://www.facebook.com/${url}`
    case 'instagram': return `https://www.instagram.com/${url}`
    case 'youtube': return `https://www.youtube.com/@${url}`
    case 'twitter': return `https://twitter.com/${url}`
    case 'line': return `https://line.me/ti/p/~${url}`
    case 'tiktok': return `https://www.tiktok.com/@${url}`
    default: return url
  }
}

export async function addLink(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const title = formData.get('title') as string
  const rawInput = formData.get('url') as string
  const platform = formData.get('platform') as string 

  if (!title || !rawInput) return { error: 'กรุณากรอกข้อมูลให้ครบ' }

  try {
    // 👇 เรียกใช้ตัวกรองที่นี่
    const finalUrl = validateAndFormatUrl(platform, rawInput)

    await supabase.from('links').insert({
      user_id: user.id,
      title: title,
      url: finalUrl,
      platform: platform || 'generic'
    })

    revalidatePath('/dashboard')
    return { success: true } // ส่งผลลัพธ์กลับไปบอกหน้าบ้าน
  } catch (error: any) {
    console.error(error)
    return { error: error.message } // ส่ง Error กลับไป
  }
}

export async function updateLink(linkId: string, newTitle: string, newUrl: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  try {
    // เราต้องรู้ว่า Link นี้เป็น Platform อะไรเพื่อเอาไป Validate
    // ดึงข้อมูลเดิมมาก่อน
    const { data: existingLink } = await supabase
        .from('links')
        .select('platform')
        .eq('id', linkId)
        .single()

    if (!existingLink) return { error: 'ไม่พบลิงก์' }

    // 👇 เรียกใช้ตัวกรองที่นี่
    const finalUrl = validateAndFormatUrl(existingLink.platform, newUrl)

    await supabase.from('links').update({
      title: newTitle,
      url: finalUrl
    }).match({ id: linkId, user_id: user.id })

    revalidatePath('/dashboard')
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}

export async function deleteLink(linkId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await supabase.from('links').delete().match({ id: linkId, user_id: user.id })
  revalidatePath('/dashboard')
}

// 👇 ฟังก์ชัน updateProfile ฉบับอัปเกรด!
export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // 1. แปลงเป็นตัวเล็กทั้งหมด และตัดช่องว่างหัวท้าย
  const rawUsername = formData.get('username') as string
  const username = rawUsername ? rawUsername.trim().toLowerCase() : null
  
  const fullName = formData.get('full_name') as string
  const bio = formData.get('bio') as string

  // 2. เช็ค Username ซ้ำ (ถ้ามีการกรอก)
  if (username) {
    // กฎ: ห้ามใช้อักขระพิเศษ (อนุญาตแค่ a-z, 0-9, _, -)
    const regex = /^[a-z0-9_-]+$/
    if (!regex.test(username)) {
        return { error: 'Username ต้องเป็นภาษาอังกฤษ ตัวเลข หรือ _ - เท่านั้น' }
    }

    // เช็คใน Database ว่ามีใครใช้หรือยัง (ที่ไม่ใช่ตัวเราเอง)
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username)
      .neq('id', user.id) // ไม่นับตัวเอง
      .single()

    if (existing) {
      return { error: 'Username นี้ถูกใช้ไปแล้ว กรุณาเปลี่ยนใหม่' }
    }
  }

  // 3. บันทึกข้อมูล
  const { error } = await supabase.from('profiles').update({
    username: username,
    full_name: fullName,
    bio: bio,
  }).eq('id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  if (username) revalidatePath(`/${username}`)
  
  return { success: true }
}