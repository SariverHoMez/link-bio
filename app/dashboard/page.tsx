import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Lock, CheckCircle2, ExternalLink } from 'lucide-react' // 👈 เพิ่ม ExternalLink
import CheckoutButton from '@/components/CheckoutButton'
import ProfileForm from '@/components/ProfileForm'
import AddLinkForm from '@/components/AddLinkForm'
import LinkList from '@/components/LinkList'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  // 🔒 กรณีที่ 1: ยังไม่จ่ายเงิน
  if (!profile?.is_premium) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-indigo-600 p-6 text-center">
            <div className="mx-auto bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">ปลดล็อกบัญชีของคุณ</h1>
            <p className="text-indigo-100 mt-2">สร้างโปรไฟล์ลิงก์ได้ไม่จำกัด</p>
          </div>
          
          <div className="p-8">
            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3 text-gray-600">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span>รวมทุก Social Link ในที่เดียว</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span>QR Code ส่วนตัวสำหรับร้านค้า</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span>ระบบดูยอดคลิก (Analytics)</span>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center mb-6">
              <span className="text-gray-500 text-sm">ค่าบริการครั้งเดียว</span>
              <div className="text-3xl font-bold text-gray-900 mt-1">฿49.00</div>
            </div>

            <CheckoutButton />

            <p className="text-xs text-center text-gray-400 mt-4">
              Secure payment via Stripe
            </p>
          </div>
        </div>
      </div>
    )
  }

  // 🔓 กรณีที่ 2: จ่ายเงินแล้ว -> โชว์เครื่องมือครบชุด
  const { data: links } = await supabase
    .from('links')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
        {/* Header */}
        <div className="bg-white border-b sticky top-0 z-10">
            <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
                <span className="font-bold text-xl tracking-tight text-indigo-600">LinkBio ✨</span>
                <div className="text-sm text-gray-600 flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Premium Plan
                </div>
            </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-8">
            <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">จัดการหน้าโปรไฟล์</h1>
                    <p className="text-gray-500">ตั้งค่าข้อมูลและลิงก์ของคุณ</p>
                </div>
                
                {/* ปุ่มกดดูหน้าเว็บจริง (จะโชว์เมื่อตั้ง Username แล้ว) */}
                {profile.username && (
                    <a 
                        href={`/${profile.username}`} 
                        target="_blank"
                        className="text-indigo-600 hover:underline text-sm font-medium flex items-center gap-1 bg-indigo-50 px-3 py-2 rounded-lg"
                    >
                        ดูหน้าเว็บจริง <ExternalLink size={16}/>
                    </a>
                )}
            </div>

            {/* 👇 1. ใส่ ProfileForm ตรงนี้ครับ (เหนือ AddLink) */}
            <ProfileForm profile={profile} />

            {/* เส้นคั่นบางๆ เพื่อความสวยงาม */}
            <hr className="border-gray-200 my-8" />

            {/* 2. ฟอร์มเพิ่มปุ่ม */}
            <div className="mb-4">
                <h2 className="text-lg font-bold text-gray-900">จัดการปุ่มลิงก์</h2>
                <p className="text-sm text-gray-500">เพิ่มปุ่ม Social Media ต่างๆ</p>
            </div>
            <AddLinkForm />

            {/* 3. รายการปุ่ม */}
            <LinkList links={links || []} />
        </div>
    </div>
  )
}