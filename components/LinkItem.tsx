'use client'

import { useState } from 'react'
import { Trash2, Pencil, Check, X, ExternalLink, Facebook, Instagram, Youtube, Twitter, Globe, MessageCircle, Music2 } from 'lucide-react'
import { updateLink, deleteLink } from '@/app/dashboard/actions'
// 👇 1. import toast
import toast from 'react-hot-toast'

// ... (Code ส่วน getPlatformIcon เหมือนเดิม) ...
const getPlatformIcon = (platform: string) => {
    // ...
    switch (platform) {
        case 'facebook': return <Facebook className="text-blue-600" />
        case 'instagram': return <Instagram className="text-pink-600" />
        case 'youtube': return <Youtube className="text-red-600" />
        case 'twitter': return <Twitter className="text-black" />
        case 'line': return <MessageCircle className="text-green-500" />
        case 'tiktok': return <Music2 className="text-black" />
        default: return <Globe className="text-gray-500" />
    }
}

export default function LinkItem({ link }: { link: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [tempTitle, setTempTitle] = useState(link.title)
  const [tempUrl, setTempUrl] = useState(link.url)
  const [isLoading, setIsLoading] = useState(false)

  const handleSave = async () => {
    setIsLoading(true)
    const toastId = toast.loading('กำลังบันทึก...')
    
    const result = await updateLink(link.id, tempTitle, tempUrl)
    
    if (result?.error) {
        // ❌ Error
        toast.error(result.error, { id: toastId })
    } else {
        // ✅ Success
        toast.success('แก้ไขสำเร็จ!', { id: toastId })
        setIsEditing(false)
    }
    
    setIsLoading(false)
  }

  // ... (ส่วน return เหมือนเดิมเป๊ะๆ ไม่ต้องแก้ UI) ...
  // โหมดแก้ไข (Edit Mode)
  if (isEditing) {
    return (
      <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-200 shadow-inner flex flex-col gap-3">
        <div className="flex flex-col md:flex-row gap-2">
           <input 
             value={tempTitle}
             onChange={(e) => setTempTitle(e.target.value)}
             className="flex-1 px-3 py-2 rounded-lg border border-indigo-300 text-sm bg-white focus:ring-1 focus:ring-indigo-500 outline-none text-gray-900 placeholder:text-gray-500"
             placeholder="ชื่อปุ่ม"
           />
           <input 
             value={tempUrl}
             onChange={(e) => setTempUrl(e.target.value)}
             className="flex-[2] px-3 py-2 rounded-lg border border-indigo-300 text-sm bg-white focus:ring-1 focus:ring-indigo-500 outline-none text-gray-900 placeholder:text-gray-500"
             placeholder="URL เต็ม"
           />
        </div>
        <div className="flex justify-end gap-2">
           <button onClick={() => setIsEditing(false)} className="px-3 py-1 text-xs text-gray-600 hover:text-gray-900 rounded-lg">ยกเลิก</button>
           <button 
             onClick={handleSave} 
             disabled={isLoading}
             className="px-4 py-1 bg-indigo-600 text-white rounded-lg text-xs hover:bg-indigo-700 flex items-center gap-1 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
           >
             {isLoading ? 'บันทึก...' : <><Check size={14}/> บันทึก</>}
           </button>
        </div>
      </div>
    )
  }

  // โหมดปกติ (View Mode)
  return (
    <div className="group flex items-center justify-between bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all">
      <div className="flex items-center gap-4 overflow-hidden">
        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center flex-shrink-0 border border-gray-100">
            {getPlatformIcon(link.platform)}
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-gray-900 truncate">{link.title}</h4>
          <a href={link.url} target="_blank" rel="noreferrer" className="text-xs text-gray-400 hover:text-indigo-500 truncate flex items-center gap-1">
            {link.url} <ExternalLink size={10} />
          </a>
        </div>
      </div>
      
      <div className="flex gap-2">
        <button
          onClick={() => setIsEditing(true)}
          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          title="แก้ไข"
        >
          <Pencil size={18} />
        </button>
        <button
          onClick={() => deleteLink(link.id)}
          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          title="ลบ"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  )
}   