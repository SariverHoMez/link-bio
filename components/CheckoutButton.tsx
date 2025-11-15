'use client'

import { useState } from 'react'

export default function CheckoutButton() {
  const [loading, setLoading] = useState(false)

  const handleCheckout = async () => {
    setLoading(true)
    try {
      // เรียก API ที่เรากำลังจะสร้างในไฟล์ที่ 2
      const response = await fetch('/api/checkout', {
        method: 'POST',
      })
      const data = await response.json()
      
      if (data.url) {
        window.location.href = data.url // เด้งไปหน้าจ่ายเงิน Stripe
      } else {
        console.error('No URL returned', data)
        alert('ไม่พบ URL สำหรับจ่ายเงิน')
        setLoading(false)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('เกิดข้อผิดพลาด กรุณาลองใหม่')
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleCheckout}
      disabled={loading}
      className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
    >
      {loading ? (
        <>
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          กำลังพาไปหน้าจ่ายเงิน...
        </>
      ) : (
        'ปลดล็อกทันที ฿49'
      )}
    </button>
  )
}