import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import { Facebook, Instagram, Youtube, Twitter, Globe, MessageCircle, Music2, ExternalLink } from 'lucide-react'

// Helper Icon (ก๊อปมาจาก LinkList ได้เลย หรือแยกเป็น utils ก็ดี)
const getPlatformIcon = (platform: string) => {
  switch (platform) {
    case 'facebook': return <Facebook className="text-white w-6 h-6" />
    case 'instagram': return <Instagram className="text-white w-6 h-6" />
    case 'youtube': return <Youtube className="text-white w-6 h-6" />
    case 'twitter': return <Twitter className="text-white w-6 h-6" />
    case 'line': return <MessageCircle className="text-white w-6 h-6" />
    case 'tiktok': return <Music2 className="text-white w-6 h-6" />
    default: return <Globe className="text-white w-6 h-6" />
  }
}

// Helper Color (สีพื้นหลังปุ่มตามแบรนด์)
const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'facebook': return 'bg-[#1877F2] hover:bg-[#166fe5]'
      case 'instagram': return 'bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] hover:opacity-90'
      case 'youtube': return 'bg-[#FF0000] hover:bg-[#d90000]'
      case 'twitter': return 'bg-black hover:bg-gray-800'
      case 'line': return 'bg-[#06C755] hover:bg-[#05b34c]'
      case 'tiktok': return 'bg-black hover:bg-gray-800'
      default: return 'bg-gray-800 hover:bg-gray-900'
    }
  }

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params
  const supabase = await createClient()

  // 1. ดึงข้อมูล Profile จาก Username
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single()

  if (!profile) {
    return notFound() // ถ้าไม่เจอ ไปหน้า 404
  }

  // 2. ดึง Links ของคนนั้น
  const { data: links } = await supabase
    .from('links')
    .select('*')
    .eq('user_id', profile.id)
    .order('created_at', { ascending: true })

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8 flex justify-center">
      <div className="max-w-md w-full space-y-8">
        
        {/* Header ส่วนตัว */}
        <div className="text-center">
          {/* Avatar (ใช้ Placeholder ไปก่อนถ้ายังไม่มีรูปจริง) */}
          <div className="mx-auto h-24 w-24 rounded-full bg-indigo-100 flex items-center justify-center text-3xl font-bold text-indigo-600 border-4 border-white shadow-lg overflow-hidden">
             {profile.avatar_url ? (
                 <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
             ) : (
                 profile.username[0].toUpperCase()
             )}
          </div>
          
          <h2 className="mt-4 text-2xl font-extrabold text-gray-900">
            @{profile.username}
          </h2>
          
          {profile.full_name && (
             <p className="text-lg font-medium text-gray-600">{profile.full_name}</p>
          )}
          
          {profile.bio && (
             <p className="mt-2 text-sm text-gray-500 max-w-xs mx-auto">{profile.bio}</p>
          )}
        </div>

        {/* รายการลิงก์ */}
        <div className="space-y-4">
          {links?.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`
                group relative w-full flex items-center justify-center py-4 px-4 border border-transparent 
                text-sm font-medium rounded-full text-white transition-all transform hover:-translate-y-1 hover:shadow-lg
                ${getPlatformColor(link.platform)}
              `}
            >
              <span className="absolute left-4 flex items-center">
                {getPlatformIcon(link.platform)}
              </span>
              <span className="text-lg">{link.title}</span>
            </a>
          ))}

           {links?.length === 0 && (
               <p className="text-center text-gray-400 italic">ยังไม่มีลิงก์</p>
           )}
        </div>

        {/* Footer */}
        <div className="text-center mt-12">
            <a href="/" className="text-xs text-gray-400 hover:text-gray-600 font-medium">
                Powered by LinkBio ✨
            </a>
        </div>

      </div>
    </div>
  )
}