'use client'

import React, { useState } from 'react'
import { ArrowLeft, LayoutGrid, CheckCircle2, Zap, Sparkles, Loader2 } from 'lucide-react'
import { t } from '@/lib/i18n'

function getDhakaDateStr() {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date())
  } catch {
    return new Date().toISOString().slice(0, 10)
  }
}

export default function StartPowerScreen({ user, plans, settings = {}, onBack, onRefresh, showToast }) {
  const lang = user?.language || 'বাংলা'
  const [loading, setLoading] = useState(false)
  const [justClaimed, setJustClaimed] = useState(null)

  const todayStr = getDhakaDateStr()
  const lastDateStr = user?.last_power_date
    ? String(user.last_power_date)
    : user?.last_power_at
    ? String(user.last_power_at).slice(0, 10)
    : ''
  const completedToday = Boolean(lastDateStr && lastDateStr === todayStr)

  const ownedVips =
    Array.isArray(user?.owned_vips) && user.owned_vips.length > 0
      ? user.owned_vips.map(Number)
      : Number(user?.vip_level || 0) > 0
      ? [Number(user.vip_level)]
      : []

  const ownedPlans = (plans || [])
    .filter((p) => ownedVips.includes(Number(p.level)))
    .sort((a, b) => Number(a.level) - Number(b.level))

  const estimatedReward =
    ownedPlans.length > 0
      ? ownedPlans.reduce((sum, p) => sum + Number(p.daily_income || 0), 0)
      : 0.67

  const vipSummary =
    ownedPlans.length > 0
      ? ownedPlans.map((p) => `VIP${p.level}`).join('+')
      : 'VIP0'

  async function handleStartPower() {
    setLoading(true)
    try {
      const res = await fetch('/api/power/start', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Could not start power session.', 'error')
        return
      }
      const rewardAmt = Number(data.reward).toFixed(2)
      setJustClaimed(rewardAmt)
      setTimeout(() => setJustClaimed(null), 2000)
      showToast(`Power started! +৳${rewardAmt} credited to your balance.`, 'success')
      await onRefresh()
    } catch {
      showToast('Network error.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-[#eaf3ff] via-[#f3f8ff] to-[#eef5ff] pb-28">
      {/* Blue gradient rounded header */}
      <div className="px-2 pt-2 animate-power-fade-up">
        <div className="gradient-blue-bar rounded-full h-[50px] px-4 flex items-center justify-between text-white shadow-[0_6px_18px_rgba(11,105,255,0.28)] relative overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 w-1/3 bg-white/15 animate-power-shimmer" />
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 flex items-center justify-center rounded-full active:bg-white/20 cursor-pointer relative z-10"
            aria-label="Back"
          >
            <ArrowLeft className="w-6 h-6" strokeWidth={2.4} />
          </button>
          <h1 className="text-[20px] font-bold tracking-tight relative z-10">{t(lang, 'startPower')}</h1>
          <div className="w-8" />
        </div>
      </div>

      {/* Main animated hydroelectric image card */}
      <div className="px-3 mt-4 animate-power-fade-up">
        <div className="relative rounded-[22px] overflow-hidden shadow-[0_12px_28px_rgba(3,40,120,0.18)] border-2 border-white">
          <img
            src={settings.img_start_power || '/images/start-power.jpg'}
            alt="Hydroelectric power station"
            className="w-full h-[220px] object-cover animate-power-slow-zoom"
          />

          {/* Animated Falling Waterfall Overlay over the 3 dam spillways */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {/* Stream 1 (left spillway) */}
            <div className="absolute left-[18%] top-[24%] w-[16%] h-[58%] rounded-b-full overflow-hidden opacity-75 mix-blend-screen">
              <div className="w-full h-full waterfall-stream waterfall-stream-fast" />
            </div>
            {/* Stream 2 (center spillway) */}
            <div className="absolute left-[36%] top-[24%] w-[16%] h-[58%] rounded-b-full overflow-hidden opacity-85 mix-blend-screen">
              <div className="w-full h-full waterfall-stream" />
            </div>
            {/* Stream 3 (right spillway) */}
            <div className="absolute left-[54%] top-[24%] w-[16%] h-[58%] rounded-b-full overflow-hidden opacity-75 mix-blend-screen">
              <div className="w-full h-full waterfall-stream waterfall-stream-slow" />
            </div>

            {/* Falling sparkling droplets */}
            {[
              { left: '22%', delay: '0s', dur: '0.85s' },
              { left: '29%', delay: '0.3s', dur: '1.05s' },
              { left: '40%', delay: '0.15s', dur: '0.78s' },
              { left: '47%', delay: '0.5s', dur: '0.95s' },
              { left: '59%', delay: '0.25s', dur: '0.9s' },
              { left: '64%', delay: '0.6s', dur: '1.1s' },
            ].map((d, i) => (
              <span
                key={i}
                className="waterfall-drop absolute top-[26%] w-[2px] h-5 rounded-full bg-white/85"
                style={{
                  left: d.left,
                  animationDelay: d.delay,
                  animationDuration: d.dur,
                }}
              />
            ))}

            {/* Billowing mist & splash spray clouds at base */}
            <div className="animate-waterfall-mist absolute left-[12%] bottom-[16%] w-[38%] h-12 rounded-full bg-gradient-to-t from-white/75 via-sky-100/45 to-transparent blur-md" />
            <div className="animate-waterfall-mist-delay absolute left-[34%] bottom-[15%] w-[44%] h-14 rounded-full bg-gradient-to-t from-white/80 via-cyan-100/40 to-transparent blur-md" />
          </div>

          {/* Soft light sweep */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-power-shimmer" />
          </div>

          {/* Live status pill */}
          <div className="absolute top-3 left-3 bg-[#021c52]/75 backdrop-blur-md border border-white/25 rounded-full px-3 py-1 flex items-center gap-1.5 text-white text-[11px] font-bold shadow">
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  completedToday ? 'bg-emerald-400' : 'bg-cyan-400'
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  completedToday ? 'bg-emerald-400' : 'bg-cyan-300'
                }`}
              />
            </span>
            <span>{completedToday ? 'ACTIVE' : 'READY'}</span>
          </div>

          {/* Bottom glowing energy strip with equalizer bars */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#021338]/90 via-[#021338]/45 to-transparent px-3.5 pt-8 pb-2.5 flex items-end justify-between text-white">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#00a2ff]/90 flex items-center justify-center shadow-[0_0_12px_rgba(0,195,255,0.75)]">
                <Zap className="w-3.5 h-3.5 fill-white text-white" />
              </div>
              <div className="text-[11.5px] font-bold tracking-wide text-sky-100">
                EDP Hydro Turbine
              </div>
            </div>

            <div className="flex items-end gap-1 h-5" aria-hidden="true">
              <span className="w-1 h-full rounded-full bg-cyan-300 origin-bottom animate-power-bar-1" />
              <span className="w-1 h-full rounded-full bg-emerald-300 origin-bottom animate-power-bar-2" />
              <span className="w-1 h-full rounded-full bg-sky-300 origin-bottom animate-power-bar-3" />
              <span className="w-1 h-full rounded-full bg-cyan-200 origin-bottom animate-power-bar-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Start power interactive card */}
      <div className="px-3 mt-4 animate-power-fade-up-delay">
        <div className="relative bg-white rounded-[24px] p-5 shadow-[0_10px_28px_rgba(12,52,130,0.09)] border border-blue-100/80 overflow-hidden">
          {/* Top thin animated energy bar */}
          <div
            className={`absolute top-0 inset-x-0 h-[3px] animate-power-flow ${
              completedToday
                ? 'bg-gradient-to-r from-emerald-400 via-green-300 to-emerald-400'
                : 'bg-gradient-to-r from-[#0066ff] via-[#00e0ff] to-[#0066ff]'
            }`}
          />

          {/* Floating reward pop animation */}
          {justClaimed && (
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-30 animate-power-float-reward">
              <div className="px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-green-400 text-white font-extrabold text-[16px] shadow-[0_8px_22px_rgba(16,185,129,0.45)] flex items-center gap-1 whitespace-nowrap">
                <Sparkles className="w-4 h-4" />
                +৳{justClaimed}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#eff6ff] flex items-center justify-center shadow-inner">
                <LayoutGrid className="w-5 h-5 text-[#0b69ff]" fill="#10b948" stroke="#0b69ff" strokeWidth={1.8} />
              </div>
              <span className="text-[17px] font-extrabold text-[#0e4494]">{t(lang, 'startPower')}</span>
            </div>
            <span className="text-[11.5px] font-extrabold px-3 py-1 rounded-full bg-[#e8f4ff] text-[#0055dd] border border-[#cfe3ff] whitespace-nowrap">
              {vipSummary} · +৳{estimatedReward.toFixed(2)}/day
            </span>
          </div>

          {ownedPlans.length > 1 && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {ownedPlans.map((p) => (
                <span
                  key={p.level}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#f0f7ff] border border-[#cfe3ff] text-[#0055dd]"
                >
                  {p.name}: +৳{Number(p.daily_income).toFixed(2)}
                </span>
              ))}
            </div>
          )}

          {/* Animated Action Button */}
          <div className="flex justify-center pt-1">
            <button
              type="button"
              disabled={loading || completedToday}
              onClick={handleStartPower}
              className={`relative w-[82%] h-[50px] rounded-full text-white font-extrabold text-[17.5px] flex items-center justify-center gap-2 overflow-hidden transition-all active:scale-95 cursor-pointer disabled:cursor-default ${
                completedToday
                  ? 'bg-gradient-to-r from-[#10b948] via-[#18cc56] to-[#10b948] shadow-[0_8px_22px_rgba(16,185,72,0.34)]'
                  : 'gradient-power-btn animate-power-btn-glow'
              }`}
            >
              {/* Moving glossy shine across button */}
              {!completedToday && (
                <span className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-power-shimmer" />
              )}

              <span className="relative z-10 flex items-center gap-2">
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>{lang === 'English' ? 'Generating...' : 'চালু হচ্ছে...'}</span>
                  </>
                ) : completedToday ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" strokeWidth={2.6} />
                    <span>{t(lang, 'completedToday')}</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5 fill-white animate-pulse" />
                    <span>{t(lang, 'startPower')}</span>
                  </>
                )}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
