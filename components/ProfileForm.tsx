'use client'

import { updateProfile } from '@/app/dashboard/actions'
import { useRef } from 'react'
import { Save } from 'lucide-react'
// 👇 1. import toast
import toast from 'react-hot-toast'

export default function ProfileForm({ profile }: { profile: any }) {
  const formRef = useRef<HTMLFormElement>(null)

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">ตั้งค่าโปรไฟล์</h3>
      
      <form 
        action={async (formData) => {
          // 👇 2. ใช้ Toast Loading
          const toastId = toast.loading('กำลังบันทึกข้อมูล...')

          const result = await updateProfile(formData)
          
          if (result?.error) {
             // ❌ ถ้า Error (ชื่อซ้ำ หรือ Database พัง)
             toast.error(result.error, { id: toastId })
          } else {
             // ✅ ถ้าสำเร็จ
             toast.success('บันทึกข้อมูลเรียบร้อย!', { id: toastId })
          }
        }}
        ref={formRef}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block uppercase font-bold">Username (URL)</label>
            <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500 text-sm font-medium">linkbio.com/</span>
                <input
                name="username"
                type="text"
                defaultValue={profile?.username || ''}
                placeholder="somchai"
                required
                // ไม่ต้องใส่ pattern ใน HTML แล้ว เพราะเราเช็คละเอียดที่ Server
                className="w-full pl-28 pr-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-colors text-gray-900 placeholder:text-gray-500"
                />
            </div>
            <p className="text-[10px] text-gray-400 mt-1 ml-1">
                * ภาษาอังกฤษพิมพ์เล็ก a-z, ตัวเลข 0-9
            </p>
          </div>
          
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block uppercase font-bold">ชื่อที่แสดง</label>
            <input
              name="full_name"
              type="text"
              defaultValue={profile?.full_name || ''}
              placeholder="สมชาย ขายดี"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-colors text-gray-900 placeholder:text-gray-500"
            />
          </div>
        </div>

        <div>
            <label className="text-xs text-gray-500 mb-1 block uppercase font-bold">คำอธิบายสั้นๆ (Bio)</label>
            <textarea
              name="bio"
              rows={2}
              defaultValue={profile?.bio || ''}
              placeholder="ยินดีต้อนรับสู่หน้าร้านของผม..."
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-colors resize-none text-gray-900 placeholder:text-gray-500"
            />
        </div>

        <button
          type="submit"
          className="self-end bg-gray-900 hover:bg-black text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors text-sm shadow-md"
        >
          <Save size={16} />
          บันทึก
        </button>
      </form>
    </div>
  )
}