'use client'

import React, { useState } from 'react'
import { ArrowLeft, LayoutGrid, CheckCircle2, Zap } from 'lucide-react'
import { SupportFloatButton } from '@/components/BrandAssets'

export default function StartPowerScreen({ user, plans, settings = {}, onBack, onRefresh, showToast, onOpenSupport }) {
  const [loading, setLoading] = useState(false)

  const todayStr = new Date().toISOString().slice(0, 10)
  const completedToday = Boolean(user?.last_power_at && user.last_power_at.slice(0, 10) === todayStr)

  const activePlan = plans?.find((p) => p.level === user?.vip_level)
  const estimatedReward = activePlan ? activePlan.daily_income : 0.67

  async function handleStartPower() {
    setLoading(true)
    try {
      const res = await fetch('/api/power/start', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Could not start power session.', 'error')
        return
      }
      showToast(`Power started! +৳${Number(data.reward).toFixed(2)} credited to your balance.`, 'success')
      await onRefresh()
    } catch {
      showToast('Network error.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col bg-[#f3f8ff] pb-28">
      {/* Blue gradient rounded header */}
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
          <h1 className="text-[20px] font-bold tracking-tight">Start power</h1>
          <div className="w-8" />
        </div>
      </div>

      {/* Main solar & wind image card */}
      <div className="px-3 mt-4">
        <div className="rounded-[20px] overflow-hidden shadow-card border border-white">
          <img
            src={settings.img_start_power || '/images/start-power.jpg'}
            alt="Solar and wind power station"
            className="w-full h-[215px] object-cover"
          />
        </div>
      </div>

      {/* Start power card */}
      <div className="px-3 mt-4">
        <div className="bg-white rounded-[22px] p-5 shadow-card border border-blue-50">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#eff6ff] flex items-center justify-center">
                <LayoutGrid className="w-5 h-5 text-[#0b69ff]" fill="#10b948" stroke="#0b69ff" strokeWidth={1.8} />
              </div>
              <span className="text-[17px] font-bold text-[#0e4494]">Start power</span>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#e8f4ff] text-[#0b69ff]">
              VIP{user?.vip_level || 0} · +৳{estimatedReward.toFixed(2)}/day
            </span>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              disabled={loading || completedToday}
              onClick={handleStartPower}
              className={`w-[78%] h-[48px] rounded-full text-white font-bold text-[18px] shadow-[0_8px_20px_rgba(8,104,255,0.3)] flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer disabled:opacity-75 ${
                completedToday ? 'bg-[#10b948]' : 'gradient-power-btn'
              }`}
            >
              {completedToday ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Completed Today
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 fill-white" />
                  {loading ? 'Starting...' : 'Start power'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <SupportFloatButton onClick={onOpenSupport} />
    </div>
  )
}
