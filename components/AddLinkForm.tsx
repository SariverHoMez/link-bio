'use client'

import { addLink } from '@/app/dashboard/actions'
import { useRef, useState } from 'react'
import { Plus, Facebook, Instagram, Youtube, Twitter, Globe, MessageCircle, Music2 } from 'lucide-react'
// 👇 1. import toast
import toast from 'react-hot-toast'

const PLATFORMS = [
  { id: 'facebook', label: 'Facebook', icon: Facebook, color: 'text-blue-600', placeholder: 'กรอก Facebook ID / Username' },
  { id: 'instagram', label: 'Instagram', icon: Instagram, color: 'text-pink-600', placeholder: 'กรอก Instagram Username (ไม่ต้องมี @)' },
  { id: 'tiktok', label: 'TikTok', icon: Music2, color: 'text-black', placeholder: 'กรอก TikTok ID' },
  { id: 'line', label: 'Line', icon: MessageCircle, color: 'text-green-500', placeholder: 'กรอก Line ID' },
  { id: 'youtube', label: 'YouTube', icon: Youtube, color: 'text-red-600', placeholder: 'กรอกชื่อช่อง (Handle)' },
  { id: 'generic', label: 'Website', icon: Globe, color: 'text-gray-500', placeholder: 'กรอกลิงก์เว็บ (https://...)' },
]

export default function AddLinkForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [selectedPlatform, setSelectedPlatform] = useState('facebook')

  const currentPlatform = PLATFORMS.find(p => p.id === selectedPlatform)

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">1. เลือกแพลตฟอร์ม</h3>
      
      <div className="flex gap-4 overflow-x-auto pb-4 mb-4 no-scrollbar">
        {PLATFORMS.map((p) => {
          const Icon = p.icon
          const isSelected = selectedPlatform === p.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPlatform(p.id)}
              className={`flex flex-col items-center gap-2 min-w-[80px] p-3 rounded-xl border transition-all ${
                isSelected 
                  ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100' 
                  : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Icon className={`w-6 h-6 ${p.color}`} />
              <span className={`text-xs font-medium ${isSelected ? 'text-indigo-700' : 'text-gray-600'}`}>
                {p.label}
              </span>
            </button>
          )
        })}
      </div>

      <h3 className="text-lg font-semibold text-gray-800 mb-4">2. กรอกข้อมูล</h3>
      
      <form 
        action={async (formData) => {
            // ใส่ Loading นิดนึงให้ดูดี
            const toastId = toast.loading('กำลังตรวจสอบ...')

            const result = await addLink(formData)
            
            if (result?.error) {
                // ❌ ถ้า Error ให้เปลี่ยน Loading เป็น Error
                toast.error(result.error, { id: toastId })
            } else {
                // ✅ ถ้าสำเร็จ ให้เปลี่ยน Loading เป็น Success
                toast.success('เพิ่มปุ่มเรียบร้อย!', { id: toastId })
                formRef.current?.reset()
                setSelectedPlatform('facebook')
            }
        }}
        ref={formRef}
        className="flex flex-col gap-4"
      >
        <input type="hidden" name="platform" value={selectedPlatform} />

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block uppercase font-bold">ชื่อปุ่ม</label>
            <input
              name="title"
              type="text"
              placeholder={`My ${currentPlatform?.label}`}
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 placeholder:text-gray-500 transition-colors"
            />
          </div>
          <div className="flex-[2]">
            <label className="text-xs text-gray-500 mb-1 block uppercase font-bold">
               {selectedPlatform === 'generic' ? 'URL' : `${currentPlatform?.label} ID / Username`}
            </label>
            <input
              name="url"
              type="text"
              placeholder={currentPlatform?.placeholder}
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 placeholder:text-gray-500 transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium flex items-center justify-center gap-2 mt-2 shadow-md shadow-indigo-200"
        >
          <Plus size={20} />
          สร้างลิงก์อัตโนมัติ ✨
        </button>
      </form>
    </div>
  )
}