'use client'

import React, { useEffect, useState } from 'react'
import { ChevronLeft } from 'lucide-react'

export default function WithdrawHistoryScreen({ lang = 'বাংলা', onBack }) {
  const isEn = lang === 'English'
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/withdraw')
      .then((r) => r.json())
      .then((d) => setItems(d.withdrawals || []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="flex-1 flex flex-col bg-[#f2f6ff] pb-28">
      <div className="h-14 px-3 flex items-center justify-between sticky top-0 z-20 bg-[#f2f6ff]/95 backdrop-blur-sm">
        <button type="button" onClick={onBack} className="p-1.5 text-[#0e1c47] cursor-pointer" aria-label="Back">
          <ChevronLeft className="w-7 h-7" strokeWidth={2.3} />
        </button>
        <h1 className="text-[22px] font-extrabold text-[#0b1f54]">
          {isEn ? 'Withdrawal history' : 'উত্তোলন হিস্টোরি'}
        </h1>
        <div className="w-9" />
      </div>

      <div className="px-3 space-y-3.5 mt-1">
        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm font-medium">
            {isEn ? 'Loading withdrawal history...' : 'উত্তোলন হিস্টোরি লোড হচ্ছে...'}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-sm font-medium">
            {isEn ? 'No withdrawal records yet.' : 'এখনো কোনো উত্তোলন রেকর্ড নেই।'}
          </div>
        ) : (
          items.map((item) => {
            const statusColor =
              item.status === 'Completed'
                ? 'text-[#10b981]'
                : item.status === 'Rejected'
                ? 'text-[#ef1427]'
                : 'text-[#fbbf24]'
            const statusText = isEn
              ? item.status
              : item.status === 'Completed'
              ? 'সম্পন্ন'
              : item.status === 'Rejected'
              ? 'বাতিল'
              : 'অপেক্ষমাণ'

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 shadow-card border border-blue-50"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="bg-[#e81224] text-white text-[13px] font-bold px-4 py-1 rounded-full">
                    {isEn ? 'Withdraw' : 'উত্তোলন'}
                  </span>
                  <span className={`text-[15px] font-bold ${statusColor}`}>{statusText}</span>
                </div>

                <div className="space-y-1.5 text-[14.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#0e1c47] font-medium">{isEn ? 'Balance' : 'পরিমাণ'}</span>
                    <span className="text-[#fbbf24] font-extrabold text-[15.5px]">
                      {item.display_amount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#0e1c47] font-medium">{isEn ? 'Type' : 'মাধ্যম'}</span>
                    <span className="text-[#0e1c47] font-semibold">{item.method}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#0e1c47] font-medium">{isEn ? 'Time' : 'সময়'}</span>
                    <span className="text-[#0e1c47] font-medium text-[13.5px]">{item.created_at}</span>
                  </div>
                </div>
              </div>
            )
          })
        )}

        {!loading && (
          <div className="text-center py-3 text-[15px] font-extrabold text-[#0b1f54]">
            {isEn ? 'No more' : 'আর কিছু নেই'}
          </div>
        )}
      </div>
    </div>
  )
}
