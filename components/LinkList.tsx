'use client'

import LinkItem from './LinkItem'

export default function LinkList({ links }: { links: any[] }) {
  if (links.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
        <p className="text-gray-500">ยังไม่มีปุ่มเลย เลือกไอคอนด้านบนแล้วเพิ่มเลย! 👆</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {links.map((link) => (
        <LinkItem key={link.id} link={link} />
      ))}
    </div>
  )
}