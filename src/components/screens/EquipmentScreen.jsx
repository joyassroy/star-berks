'use client'

import React, { useState } from 'react'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { t } from '@/lib/i18n'

export default function EquipmentScreen({ user, plans = [], onBack, onRefresh, showToast }) {
  const lang = user?.language || 'বাংলা'
  const [upgradingLevel, setUpgradingLevel] = useState(null)

  async function handleUpgrade(plan) {
    setUpgradingLevel(plan.level)
    try {
      const res = await fetch('/api/equipment/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level: plan.level }),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Upgrade failed.', 'error')
        return
      }
      showToast(`Upgraded to ${plan.name}! Upgrade bonus +৳${plan.upgrade_bonus} added.`, 'success')
      await onRefresh()
    } catch {
      showToast('Network error.', 'error')
    } finally {
      setUpgradingLevel(null)
    }
  }

  return (
    <div className="flex-1 flex flex-col bg-[#f3f8ff] pb-28">
      {/* Curved blue gradient header */}
      <div className="px-2 pt-2">
        <div className="gradient-blue-bar rounded-full h-[50px] px-4 flex items-center justify-between text-white shadow-md">
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 flex items-center justify-center rounded-full active:bg-white/20 cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-6 h-6" strokeWidth={2.4} />
          </button>
          <h1 className="text-[22px] font-bold tracking-tight">{t(lang, 'equipment')}</h1>
          <div className="w-8" />
        </div>
      </div>

      {/* VIP Cards */}
      <div className="px-3 mt-4 space-y-4">
        {[...plans]
          .sort((a, b) => Number(a.level || 0) - Number(b.level || 0))
          .map((plan) => {
          const ownedVips =
            Array.isArray(user?.owned_vips) && user.owned_vips.length > 0
              ? user.owned_vips.map(Number)
              : Number(user?.vip_level || 0) > 0
              ? [Number(user.vip_level)]
              : []
          const isOwned = ownedVips.includes(Number(plan.level))
          return (
            <div
              key={plan.id}
              className="bg-white rounded-[18px] overflow-hidden shadow-card border border-blue-50"
            >
              {/* Photo with Vip badge */}
              <div className="relative h-[108px] w-full overflow-hidden">
                <img
                  src={plan.image}
                  alt={plan.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-0 left-0 bg-gradient-to-r from-[#0864ff] to-[#1e90ff] text-white font-bold text-[15px] px-4 py-1.5 rounded-br-2xl shadow-md min-w-[78px] text-center">
                  {plan.name}
                </div>
              </div>

              {/* Stats row + Upgrade button */}
              <div className="px-2.5 py-3 flex items-center justify-between gap-2 bg-white">
                <div className="flex-1 grid grid-cols-3 divide-x divide-slate-300 text-center">
                  <div className="px-1">
                    <div className="text-[11px] font-semibold text-[#1f2937] leading-tight">{t(lang, 'income')}</div>
                    <div className="text-[13px] font-extrabold text-[#0b1b3a] mt-0.5">
                      TK{plan.daily_income}
                    </div>
                  </div>
                  <div className="px-1">
                    <div className="text-[11px] font-semibold text-[#1f2937] leading-tight whitespace-nowrap">
                      {t(lang, 'cashPledge')}
                    </div>
                    <div className="text-[13px] font-extrabold text-[#0b1b3a] mt-0.5">
                      TK{plan.cash_pledge}
                    </div>
                  </div>
                  <div className="px-1">
                    <div className="text-[11px] font-semibold text-[#1f2937] leading-tight whitespace-nowrap">
                      {t(lang, 'upgradeBonus')}
                    </div>
                    <div className="text-[13px] font-extrabold text-[#0b1b3a] mt-0.5">
                      {plan.upgrade_bonus}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isOwned || upgradingLevel === plan.level}
                  onClick={() => handleUpgrade(plan)}
                  className={`h-[34px] min-w-[78px] px-3 rounded-full text-white font-bold text-[13px] flex items-center justify-center gap-1 shrink-0 shadow-sm active:scale-95 transition-transform cursor-pointer ${
                    isOwned
                      ? 'bg-[#64748b] opacity-80 cursor-default'
                      : 'bg-[#1bb527] hover:bg-[#179e22]'
                  }`}
                >
                  {isOwned ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t(lang, 'active')}
                    </>
                  ) : upgradingLevel === plan.level ? (
                    '...'
                  ) : (
                    t(lang, 'upgrade')
                  )}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
