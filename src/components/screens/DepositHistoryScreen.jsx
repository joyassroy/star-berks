'use client'

import React, { useEffect, useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { SupportFloatButton } from '@/components/BrandAssets'

export default function DepositHistoryScreen({ onBack, onOpenSupport }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/deposit')
      .then((r) => r.json())
      .then((d) => setItems(d.deposits || []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="flex-1 flex flex-col bg-[#f2f6ff] pb-28">
      <div className="h-14 px-3 flex items-center justify-between sticky top-0 z-20 bg-[#f2f6ff]/95 backdrop-blur-sm">
        <button type="button" onClick={onBack} className="p-1.5 text-[#0e1c47] cursor-pointer" aria-label="Back">
          <ChevronLeft className="w-7 h-7" strokeWidth={2.3} />
        </button>
        <h1 className="text-[24px] font-extrabold text-[#0b1f54]">Deposit history</h1>
        <div className="w-9" />
      </div>

      <div className="px-3 space-y-3.5 mt-1">
        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm font-medium">Loading deposit history...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-sm font-medium">No deposit records yet.</div>
        ) : (
          items.map((item) => {
            const isSuccess = item.status === 'Success'
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 shadow-card border border-blue-50"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="bg-[#12cf5f] text-white text-[13px] font-bold px-4 py-1 rounded-full">
                    Deposit
                  </span>
                  <span
                    className={`text-[15px] font-bold ${
                      isSuccess ? 'text-[#22c55e]' : 'text-[#fbbf24]'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-[14.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#0e1c47] font-medium">Order amount</span>
                    <span className="text-[#fbbf24] font-extrabold text-[15.5px]">
                      {item.display_amount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#0e1c47] font-medium">Type</span>
                    <span className="text-[#0e1c47] font-semibold">{item.method}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#0e1c47] font-medium">Time</span>
                    <span className="text-[#0e1c47] font-medium text-[13.5px]">{item.created_at}</span>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      <SupportFloatButton onClick={onOpenSupport} />
    </div>
  )
}
