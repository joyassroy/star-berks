'use client'

import React, { useEffect, useState } from 'react'
import { ChevronLeft, Users, ShieldCheck, Coins, BadgeDollarSign, ChevronRight } from 'lucide-react'
import { formatBDT, t } from '@/lib/i18n'

export default function TeamScreen({ lang = 'বাংলা', onBack }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState({ 1: false, 2: false, 3: false })

  useEffect(() => {
    fetch('/api/team', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => setData(json))
      .finally(() => setLoading(false))
  }, [])

  const stats = data?.stats || { totalAccounts: 0, deposited: 0, totalDeposit: 0, totalEarning: 0 }

  return (
    <div className="flex-1 flex flex-col bg-[#f2f6ff] pb-28">
      {/* Top Deep-Blue Header */}
      <div className="bg-gradient-to-r from-[#02247a] via-[#0645c8] to-[#0074ff] h-14 px-3 flex items-center justify-between text-white sticky top-0 z-20 shadow-md">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center rounded-full active:bg-white/20 cursor-pointer"
          aria-label="Back"
        >
          <ChevronLeft className="w-7 h-7" strokeWidth={2.5} />
        </button>
        <h1 className="text-[21px] font-extrabold tracking-tight">{t(lang, 'myTeam')}</h1>
        <div className="w-9" />
      </div>

      <div className="p-3 space-y-3.5">
        {/* 4 Blue KPI Summary Cards */}
        <div className="grid grid-cols-4 gap-2">
          <KpiCard icon={Users} value={stats.totalAccounts} label={t(lang, 'totalAccounts')} />
          <KpiCard icon={ShieldCheck} value={stats.deposited} label={t(lang, 'deposited')} />
          <KpiCard icon={Coins} value={`৳${Number(stats.totalDeposit || 0).toLocaleString()}`} label={t(lang, 'totalDeposit')} />
          <KpiCard icon={BadgeDollarSign} value={`৳${formatBDT(stats.totalEarning)}`} label={t(lang, 'totalEarning')} />
        </div>

        {/* Commission Summary Strip */}
        <div className="bg-[#eaf2ff] border border-[#cfe1ff] rounded-2xl px-3.5 py-2.5 text-[11px] font-semibold text-[#0b2a66] flex items-center justify-between gap-2">
          <span>{lang === 'English' ? 'Deposit L1:' : 'ডিপোজিট L1:'} <b className="text-[#0066ff]">10%</b></span>
          <span>•</span>
          <span>{lang === 'English' ? 'Daily L1:' : 'দৈনিক L1:'} <b className="text-[#059669]">12%</b></span>
          <span>L2: <b className="text-[#059669]">6%</b></span>
          <span>L3: <b className="text-[#059669]">3%</b></span>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm font-medium">
            {lang === 'English' ? 'Loading team data...' : 'টিমের তথ্য লোড হচ্ছে...'}
          </div>
        ) : (
          <>
            <LevelCard
              level={1}
              lang={lang}
              badge={lang === 'English' ? '10% Dep · 12% Daily' : '১০% ডিপোজিট · ১২% দৈনিক'}
              members={data?.level1 || []}
              isExpanded={expanded[1]}
              onToggle={() => setExpanded((e) => ({ ...e, 1: !e[1] }))}
            />
            <LevelCard
              level={2}
              lang={lang}
              badge={lang === 'English' ? '6% Daily Commission' : '৬% দৈনিক কমিশন'}
              members={data?.level2 || []}
              isExpanded={expanded[2]}
              onToggle={() => setExpanded((e) => ({ ...e, 2: !e[2] }))}
            />
            <LevelCard
              level={3}
              lang={lang}
              badge={lang === 'English' ? '3% Daily Commission' : '৩% দৈনিক কমিশন'}
              members={data?.level3 || []}
              isExpanded={expanded[3]}
              onToggle={() => setExpanded((e) => ({ ...e, 3: !e[3] }))}
            />
          </>
        )}
      </div>
    </div>
  )
}

function KpiCard({ icon: Icon, value, label }) {
  return (
    <div className="bg-gradient-to-b from-[#0b6dff] to-[#022a78] rounded-xl px-1 py-2.5 text-center text-white shadow-md flex flex-col items-center justify-center">
      <Icon className="w-5 h-5 text-white mb-1" strokeWidth={2.2} />
      <div className="text-[13px] font-extrabold leading-tight truncate max-w-full">{value}</div>
      <div className="text-[9px] text-sky-100/90 font-medium mt-0.5 leading-tight">{label}</div>
    </div>
  )
}

function LevelCard({ level, lang = 'বাংলা', badge, members, isExpanded, onToggle }) {
  const isEn = lang === 'English'
  const visible = isExpanded ? members : members.slice(0, 3)
  const levelDeposited = members.filter((m) => m.recharge_total > 0).length
  const levelTotalDep = members.reduce((s, m) => s + Number(m.recharge_total || 0), 0)

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-card border border-[#cde0ff]">
      {/* Blue Header Bar */}
      <div className="bg-gradient-to-r from-[#02247a] via-[#0748d1] to-[#006eff] px-3.5 py-2.5 flex items-center justify-between gap-2 text-white">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-white" fill="white" />
          <span className="text-[16px] font-extrabold">{isEn ? `Level ${level}` : `লেভেল ${level}`}</span>
        </div>
        <span className="bg-[#00b4ff]/90 border border-white/30 text-white text-[10.5px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap">
          {badge}
        </span>
      </div>

      {/* Table Header */}
      <div className="grid grid-cols-[28px_1.2fr_1fr_72px] bg-[#04236e] text-white text-[11.5px] font-bold px-3 py-1.5 text-center">
        <span>#</span>
        <span className="text-left pl-1">{isEn ? 'Name' : 'নাম'}</span>
        <span>{isEn ? 'User ID' : 'ইউজার আইডি'}</span>
        <span>{isEn ? 'Status' : 'অবস্থা'}</span>
      </div>

      {/* Rows */}
      {visible.length === 0 ? (
        <div className="py-5 text-center text-[12px] text-slate-400 font-medium">
          {isEn ? `No Level ${level} members yet` : `লেভেল ${level}-এ এখনো কোনো সদস্য নেই`}
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {visible.map((m, idx) => (
            <div
              key={m.id}
              className="grid grid-cols-[28px_1.2fr_1fr_72px] items-center px-3 py-2 text-[12px] text-center"
            >
              <span className="font-bold text-[#0b1b3a]">{idx + 1}</span>
              <span className="text-left pl-1 font-semibold text-[#0b1b3a] truncate">{m.name}</span>
              <span className="text-slate-600 font-medium text-[11px] truncate">{m.uid}</span>
              <span
                className={`mx-auto px-2.5 py-0.5 rounded-full text-[10.5px] font-bold text-white whitespace-nowrap ${
                  m.vip_level > 0 ? 'bg-[#0b69ff]' : 'bg-[#062468]'
                }`}
              >
                VIP {m.vip_level}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Expanded Overview Stats */}
      {isExpanded && (
        <div className="px-3.5 py-2.5 bg-[#f4f8ff] border-t border-blue-100 flex items-center justify-between text-[11.5px] text-[#0b2a66]">
          <span>{isEn ? 'Members:' : 'সদস্য:'} <b>{members.length}</b></span>
          <span>{isEn ? 'Deposited:' : 'ডিপোজিটকৃত:'} <b>{levelDeposited}</b></span>
          <span>{isEn ? 'Deposit:' : 'ডিপোজিট:'} <b>৳{levelTotalDep.toLocaleString()}</b></span>
        </div>
      )}

      {/* See Overview Button */}
      <div className="py-2.5 flex justify-center bg-white border-t border-slate-100">
        <button
          type="button"
          onClick={onToggle}
          className="h-[32px] px-7 rounded-full bg-gradient-to-r from-[#022b80] via-[#0955dc] to-[#022b80] text-white text-[12.5px] font-bold flex items-center gap-1 shadow-sm active:scale-95 transition-transform cursor-pointer"
        >
          {isExpanded ? t(lang, 'hideOverview') : t(lang, 'seeOverview')}
          <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} strokeWidth={3} />
        </button>
      </div>
    </div>
  )
}
