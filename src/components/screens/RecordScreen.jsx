'use client'

import React, { useEffect, useState } from 'react'
import { ArrowLeft, Zap, Gift, TrendingUp, Award } from 'lucide-react'
import { formatBDT } from '@/lib/i18n'

const ICONS = {
  Power: { icon: Zap, color: '#0b69ff', bg: '#e8f2ff' },
  Gift: { icon: Gift, color: '#ec4899', bg: '#fce7f3' },
  Upgrade: { icon: Award, color: '#10b948', bg: '#e9faef' },
  Bonus: { icon: TrendingUp, color: '#f59e0b', bg: '#fff4de' },
  Income: { icon: TrendingUp, color: '#0b69ff', bg: '#e8f2ff' },
}

export default function RecordScreen({ lang = 'বাংলা', onBack }) {
  const isEn = lang === 'English'
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/records')
      .then((r) => r.json())
      .then((d) => setRecords(d.records || []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="flex-1 flex flex-col bg-[#f2f6ff] pb-28">
      <div className="px-2 pt-2">
        <div className="gradient-blue-bar rounded-full h-[50px] px-4 flex items-center justify-between text-white shadow-md">
          <button type="button" onClick={onBack} className="w-8 h-8 flex items-center justify-center cursor-pointer">
            <ArrowLeft className="w-6 h-6" strokeWidth={2.4} />
          </button>
          <h1 className="text-[20px] font-bold">{isEn ? 'Record' : 'রেকর্ড'}</h1>
          <div className="w-8" />
        </div>
      </div>

      <div className="px-3 mt-4 space-y-3">
        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm">
            {isEn ? 'Loading records...' : 'রেকর্ড লোড হচ্ছে...'}
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-sm">
            {isEn ? 'No records yet.' : 'এখনো কোনো রেকর্ড নেই।'}
          </div>
        ) : (
          records.map((rec) => {
            const meta = ICONS[rec.category] || ICONS.Income
            const Icon = meta.icon
            return (
              <div
                key={rec.id}
                className="bg-white rounded-2xl p-3.5 shadow-card border border-blue-50 flex items-center gap-3"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: meta.bg, color: meta.color }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-bold text-[#0e1c47] truncate">{rec.title}</div>
                  <div className="text-[12px] text-slate-500 mt-0.5">{rec.created_at}</div>
                </div>
                <div className="text-[15px] font-extrabold text-[#10b948] shrink-0">
                  +৳{formatBDT(rec.amount)}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
