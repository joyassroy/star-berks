'use client'

import React, { useState, useEffect, useRef } from 'react'
import { ArrowLeft, LayoutGrid, CheckCircle2, Zap, Sparkles, Loader2, Volume2, VolumeX } from 'lucide-react'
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
  const isEn = lang === 'English'
  const [loading, setLoading] = useState(false)
  const [videoOpen, setVideoOpen] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const [countdown, setCountdown] = useState(10)
  const [muted, setMuted] = useState(false)
  const [rewardPopup, setRewardPopup] = useState(null)
  const videoRef = useRef(null)
  const apiResultRef = useRef(null)
  const timerRef = useRef(null)
  const finishRef = useRef(null)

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
      : 10

  const vipSummary =
    ownedPlans.length > 0
      ? ownedPlans.map((p) => `VIP${p.level}`).join('+')
      : 'VIP0'

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (finishRef.current) clearTimeout(finishRef.current)
    }
  }, [])

  // Play video with sound as soon as popup opens
  useEffect(() => {
    if (!videoOpen || !videoRef.current) return
    const vid = videoRef.current
    vid.currentTime = 0
    vid.muted = muted
    const playPromise = vid.play()
    if (playPromise?.catch) {
      playPromise.catch(() => {
        // Fallback to muted if browser autoplay policy blocks sound
        vid.muted = true
        setMuted(true)
        vid.play().catch(() => {})
      })
    }
  }, [videoOpen])

  function toggleMute() {
    const next = !muted
    setMuted(next)
    if (videoRef.current) {
      videoRef.current.muted = next
    }
  }

  async function handleStartPower() {
    if (loading || completedToday || videoOpen) return
    setLoading(true)
    setVideoReady(false)
    setCountdown(10)
    setMuted(false)
    setVideoOpen(true)
    apiResultRef.current = null

    // Start API call in parallel with the 10-second waterfall video popup
    const apiPromise = fetch('/api/power/start', { method: 'POST' })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}))
        return { ok: res.ok, data }
      })
      .catch(() => ({ ok: false, data: { error: 'Network error.' } }))

    apiPromise.then((result) => {
      apiResultRef.current = result
    })

    // 10-second countdown
    let remaining = 10
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      remaining -= 1
      if (remaining >= 0) setCountdown(remaining)
    }, 1000)

    if (finishRef.current) clearTimeout(finishRef.current)
    finishRef.current = setTimeout(async () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (videoRef.current) {
        videoRef.current.pause()
      }
      setVideoOpen(false)
      setVideoReady(false)

      const result = apiResultRef.current || (await apiPromise)
      setLoading(false)

      if (!result?.ok) {
        showToast(result?.data?.error || 'Could not start power session.', 'error')
        return
      }

      const rewardAmt = Number(result.data.reward || 0).toFixed(2)
      setRewardPopup(rewardAmt)
      await onRefresh()
    }, 10000)
  }

  const progressPct = ((10 - countdown) / 10) * 100

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-[#eaf3ff] via-[#f3f8ff] to-[#eef5ff] pb-28">
      {/* Preload video in background when Work screen opens to eliminate black flash */}
      {!completedToday && (
        <video
          src="/videos/start-power.mp4"
          preload="auto"
          muted
          playsInline
          className="hidden"
          aria-hidden="true"
        />
      )}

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

      {/* Static dam image initially (video plays in popup after tapping Start Power) */}
      <div className="px-3 mt-4 animate-power-fade-up">
        <div className="relative rounded-[22px] overflow-hidden shadow-[0_12px_28px_rgba(3,40,120,0.18)] border-2 border-white bg-[#021338]">
          <img
            src={settings.img_start_power || '/images/start-power.jpg'}
            alt="Hydroelectric power station"
            className="w-full h-[220px] object-cover block"
          />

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
              {!completedToday && (
                <span className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-power-shimmer" />
              )}

              <span className="relative z-10 flex items-center gap-2">
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>{isEn ? 'Generating...' : 'চালু হচ্ছে...'}</span>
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

      {/* 5-Second Waterfall Video Popup Modal (with Sound) */}
      {videoOpen && (
        <div className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="w-full max-w-[360px] rounded-[24px] overflow-hidden bg-gradient-to-b from-[#04245e] to-[#021235] border-[1.5px] border-[#00b4ff]/80 shadow-[0_0_32px_rgba(0,145,255,0.45)] text-white">
            <div className="relative bg-[#021338]">
              {/* Poster image stays visible until video actually starts playing (prevents black screen flash) */}
              <img
                src={settings.img_start_power || '/images/start-power.jpg'}
                alt="Hydroelectric power station"
                className={`absolute inset-0 w-full h-[225px] object-cover transition-opacity duration-200 pointer-events-none ${
                  videoReady ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <video
                ref={videoRef}
                src="/videos/start-power.mp4"
                poster={settings.img_start_power || '/images/start-power.jpg'}
                playsInline
                loop
                preload="auto"
                onPlaying={() => setVideoReady(true)}
                onLoadedData={() => setVideoReady(true)}
                className="w-full h-[225px] object-cover block"
              />
              {/* Countdown badge */}
              <div className="absolute top-3 left-3 bg-[#021c52]/80 backdrop-blur-md border border-white/25 rounded-full px-3 py-1 text-[11.5px] font-extrabold text-cyan-200 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 fill-cyan-300 text-cyan-300 animate-pulse" />
                <span>{countdown}s</span>
              </div>
              {/* Mute/Unmute button */}
              <button
                type="button"
                onClick={toggleMute}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#021c52]/80 backdrop-blur-md border border-white/25 flex items-center justify-center text-white cursor-pointer"
                aria-label="Toggle sound"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>

            <div className="p-4 space-y-2.5 text-center">
              <div className="text-[15.5px] font-extrabold text-white">
                {isEn ? 'Generating Hydropower...' : 'জলবিদ্যুৎ উৎপাদন চলছে...'}
              </div>
              <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00b4ff] to-[#22e56b] transition-all duration-1000 ease-linear"
                  style={{ width: `${Math.min(100, Math.max(12, progressPct))}%` }}
                />
              </div>
              <div className="text-[11.5px] text-sky-200/90">
                {isEn
                  ? `Completing in ${countdown} seconds...`
                  : `${countdown} সেকেন্ড পর আপনার অ্যাকাউন্টে টাকা যোগ হবে...`}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Celebratory Reward Added Popup Modal */}
      {rewardPopup !== null && (
        <div
          className="fixed inset-0 z-[75] bg-black/65 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={() => setRewardPopup(null)}
        >
          <div
            className="w-full max-w-[330px] rounded-[26px] bg-white p-6 text-center shadow-2xl space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-16 mx-auto rounded-full bg-[#e9fbf0] text-[#10b948] flex items-center justify-center shadow-inner">
              <CheckCircle2 className="w-10 h-10" strokeWidth={2.5} />
            </div>
            <div className="text-[18px] font-extrabold text-[#0b1f54]">
              {isEn ? 'Congratulations!' : 'অভিনন্দন!'}
            </div>
            <div className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#10b948] to-[#22c55e] text-white font-extrabold text-[22px] shadow-[0_8px_20px_rgba(16,185,72,0.35)]">
              <Sparkles className="w-5 h-5" />
              +৳{rewardPopup}
            </div>
            <p className="text-[13px] text-slate-600 leading-relaxed">
              {isEn
                ? 'Your daily Start Power reward has been added to your account balance.'
                : 'আজকের স্টার্ট পাওয়ারের টাকা আপনার অ্যাকাউন্ট ব্যালেন্সে সফলভাবে যোগ হয়েছে।'}
            </p>
            <button
              type="button"
              onClick={() => setRewardPopup(null)}
              className="w-full h-11 rounded-full bg-gradient-to-r from-[#0066ff] to-[#00b4ff] text-white font-extrabold text-[15px] shadow-md active:scale-95 transition cursor-pointer"
            >
              {isEn ? 'OK' : 'ঠিক আছে'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
