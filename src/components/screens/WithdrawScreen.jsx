'use client'

import React, { useState } from 'react'
import { ChevronLeft, RefreshCw, Wallet, Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import { NagadIcon, BkashIcon, UsdtIcon } from '@/components/BrandAssets'
import { formatBDT } from '@/lib/i18n'

const PRESETS_BDT = [200, 500, 2000, 5000, 10000, 15000, 20000, 25000]
const PRESETS_USDT = [10, 20, 50, 100, 150, 200, 300, 500]

function formatHour12(h) {
  const hour = ((Number(h) % 24) + 24) % 24
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const h12 = hour % 12 === 0 ? 12 : hour % 12
  return `${h12}:00 ${suffix}`
}

function getDhakaMinutesClient() {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Dhaka',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date())
    const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0)
    const hour = rawHour === 24 ? 0 : rawHour
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0)
    return hour * 60 + minute
  } catch {
    return null
  }
}

export default function WithdrawScreen({
  user,
  lang = 'বাংলা',
  settings = {},
  onBack,
  onNavigate,
  onRefresh,
  onSuccessHistory,
  showToast,
  onOpenSupport,
}) {
  const isEn = lang === 'English'
  const [amount, setAmount] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const minBdt = settings.withdraw_min_bdt || '200'
  const minUsdt = settings.withdraw_min_usdt || '10'
  const usdtRate = Number(settings.usdt_rate || 127)
  const feePct = Number(settings.withdraw_fee_percent || 15)
  const timeLimitEnabled = String(settings.withdraw_time_enabled ?? '1') === '1'
  const startHour = Number(settings.withdraw_start_hour ?? 10)
  const endHour = Number(settings.withdraw_end_hour ?? 17)
  const hours = timeLimitEnabled
    ? `${formatHour12(startHour)} - ${formatHour12(endHour)} (BST)`
    : settings.withdraw_hours || '10:00 AM to 5:00 PM (17:00)'
  const numAmount = Number(amount || 0)
  const feeValue = numAmount > 0 ? Number((numAmount * (feePct / 100)).toFixed(2)) : 0
  const receiveValue = numAmount > 0 ? Number((numAmount - feeValue).toFixed(2)) : 0
  const wallet = user?.boundWallet
  const isUsdt = String(wallet?.walletType || '').toLowerCase().includes('usdt')
  const presets = isUsdt ? PRESETS_USDT : PRESETS_BDT
  const convertedBdt = isUsdt && numAmount > 0 ? Number((numAmount * usdtRate).toFixed(2)) : 0
  const receiveBdt = isUsdt && receiveValue > 0 ? Number((receiveValue * usdtRate).toFixed(2)) : 0

  const hasVip = Number(user?.vip_level || 0) >= 1
  const curMins = timeLimitEnabled ? getDhakaMinutesClient() : null
  const isWithdrawOpen =
    !timeLimitEnabled ||
    curMins === null ||
    startHour === endHour ||
    (startHour * 60 < endHour * 60
      ? curMins >= startHour * 60 && curMins < endHour * 60
      : curMins >= startHour * 60 || curMins < endHour * 60)

  async function handleWithdraw(e) {
    e.preventDefault()
    if (!hasVip) {
      showToast('উত্তোলন করতে হলে কমপক্ষে VIP 1 কেনা থাকতে হবে।', 'error')
      return
    }
    if (!isWithdrawOpen) {
      showToast(`উত্তোলনের সময়: ${formatHour12(startHour)} থেকে ${formatHour12(endHour)} (বাংলাদেশ সময়)।`, 'error')
      return
    }
    if (!wallet) {
      showToast('Please bind your E-Wallet first.', 'error')
      onNavigate('wallet')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(amount), password }),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Withdrawal failed.', 'error')
        return
      }
      showToast(`Withdrawal request submitted (${data.withdrawal.display_amount}).`, 'success')
      setAmount('')
      setPassword('')
      await onRefresh()
      onSuccessHistory()
    } catch {
      showToast('Network error.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col bg-[#f5f6fa] pb-28">
      {/* Header */}
      <div className="bg-white h-13 px-3 flex items-center justify-between border-b border-slate-100 sticky top-0 z-20">
        <button type="button" onClick={onBack} className="p-1.5 text-[#0e1c47] cursor-pointer" aria-label="Back">
          <ChevronLeft className="w-6 h-6" strokeWidth={2.4} />
        </button>
        <h1 className="text-[20px] font-bold text-[#0e1c47]">{isEn ? 'Withdraw' : 'উত্তোলন'}</h1>
        <div className="w-9" />
      </div>

      <form onSubmit={handleWithdraw} className="p-3 space-y-3.5">
        {/* Red Available Balance Card */}
        <div className="gradient-red-card rounded-2xl p-5 text-white relative overflow-hidden shadow-[0_8px_22px_rgba(239,20,39,0.28)]">
          <div className="relative z-10">
            <div className="text-[14px] text-white/90 font-medium">{isEn ? 'Available Balance' : 'উপলব্ধ ব্যালেন্স'}</div>
            <div className="mt-2 flex items-center gap-2.5">
              <span className="text-[31px] font-extrabold leading-none tracking-tight">
                ৳{formatBDT(user?.balance)}
              </span>
              <button
                type="button"
                onClick={onRefresh}
                className="text-white/90 hover:text-white active:rotate-180 transition-transform cursor-pointer"
                aria-label="Refresh balance"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="absolute right-4 top-3 opacity-20 pointer-events-none">
            <Wallet className="w-24 h-24 text-white" strokeWidth={1.4} />
          </div>
          <div className="mt-4 flex justify-end gap-1.5 text-white text-sm">
            <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
          </div>
        </div>

        {/* VIP / Time Window Status Warning */}
        {!hasVip && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-[12.5px] font-semibold text-amber-800">
            উত্তোলন করতে হলে কমপক্ষে <b>VIP 1</b> কেনা থাকতে হবে।
          </div>
        )}
        {hasVip && !isWithdrawOpen && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3 text-[12.5px] font-semibold text-rose-700">
            এখন উত্তোলন বন্ধ আছে। উত্তোলনের সময়: <b>{formatHour12(startHour)} - {formatHour12(endHour)}</b> (বাংলাদেশ সময়)।
          </div>
        )}

        {/* E-Wallet chip */}
        <div>
          <span className="inline-flex items-center gap-2 bg-[#ffe9eb] text-[#0e1c47] text-[14px] font-bold px-4 py-2 rounded-xl border border-[#ffd2d6]">
            <Wallet className="w-4 h-4 text-[#ef1427]" fill="#ef1427" />
            {isEn ? 'E-Wallet' : 'ই-ওয়ালেট'}
          </span>
        </div>

        {/* Bound account card */}
        <button
          type="button"
          onClick={() => onNavigate('wallet')}
          className="w-full bg-white rounded-2xl px-4 py-3 shadow-card border border-slate-100 flex items-center gap-3 text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
            {wallet?.walletType?.toLowerCase().includes('bkash') ? (
              <BkashIcon size={38} />
            ) : wallet?.walletType?.toLowerCase().includes('nagad') ? (
              <NagadIcon size={38} />
            ) : wallet?.walletType?.toLowerCase().includes('usdt') ? (
              <UsdtIcon size={34} variant="emerald" />
            ) : (
              <Wallet className="w-5 h-5 text-[#ef1427]" fill="#ef1427" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            {wallet ? (
              <>
                <div className="text-[14px] font-extrabold text-[#0e1c47] uppercase">
                  {wallet.walletType}
                </div>
                <div className="text-[13px] font-semibold text-slate-500">
                  {wallet.maskedAddress}
                </div>
              </>
            ) : (
              <>
                <div className="text-[14px] font-extrabold text-[#ef1427]">
                  {isEn ? 'No E-Wallet Bound' : 'কোনো ই-ওয়ালেট যুক্ত নেই'}
                </div>
                <div className="text-[12.5px] text-slate-500">
                  {isEn ? 'Tap here to bind bKash / Nagad / USDT' : 'বিকাশ / নগদ / USDT যুক্ত করতে ট্যাপ করুন'}
                </div>
              </>
            )}
          </div>
        </button>

        {/* Withdrawal Amount card */}
        <div className="bg-white rounded-2xl p-4 shadow-card border border-slate-100 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14.5px] font-bold text-[#0e1c47]">
              {isEn ? 'Withdrawal Amount' : 'উত্তোলনের পরিমাণ'}
            </span>
            <span className="text-[12px] font-semibold text-slate-500">
              {isUsdt
                ? isEn
                  ? `Limits: $${minUsdt} - $500`
                  : `সীমা: $${minUsdt} - $500`
                : isEn
                ? `Limits: ৳${minBdt} - ৳25,000`
                : `সীমা: ৳${minBdt} - ৳25,000`}
            </span>
          </div>

          {isUsdt && (
            <div className="flex items-center justify-between bg-[#ecfdf5] border border-[#bbf7d0] rounded-xl px-3 py-2 text-[12px] font-bold text-[#047857]">
              <span>{isEn ? 'Exchange Rate' : 'বিনিময় হার'}</span>
              <span>1 USDT = ৳{usdtRate}</span>
            </div>
          )}

          <div className="grid grid-cols-4 gap-2">
            {presets.map((val) => {
              const active = Number(amount) === val
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(String(val))}
                  className={`h-[38px] rounded-xl text-[13px] font-bold border transition-colors cursor-pointer ${
                    active
                      ? isUsdt
                        ? 'bg-[#ecfdf5] border-[#059669] text-[#059669]'
                        : 'bg-[#fff1f2] border-[#ef1427] text-[#ef1427]'
                      : isUsdt
                      ? 'bg-white border-slate-200 text-[#059669]'
                      : 'bg-white border-slate-200 text-[#ef1427]'
                  }`}
                >
                  {isUsdt ? `$${val}` : `৳${val.toLocaleString()}`}
                </button>
              )
            })}
          </div>

          <div>
            <label className="text-[13px] font-bold text-[#0e1c47] block mb-1.5">
              {isUsdt
                ? isEn
                  ? 'Enter Amount (USDT $)'
                  : 'ডলারের পরিমাণ লিখুন (USDT $)'
                : isEn
                ? 'Enter Amount'
                : 'টাকার পরিমাণ লিখুন'}
            </label>
            <div className="flex items-center gap-2.5 h-[46px] px-3.5 rounded-xl border border-slate-200 bg-white">
              <span className={`text-[19px] font-bold ${isUsdt ? 'text-[#059669]' : 'text-slate-600'}`}>
                {isUsdt ? '$' : '৳'}
              </span>
              <input
                type="number"
                step={isUsdt ? '0.01' : '1'}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={isUsdt ? (isEn ? 'Enter amount in USD ($)' : 'USDT ($) পরিমাণ লিখুন') : (isEn ? 'Enter your balance' : 'পরিমাণ লিখুন')}
                className="flex-1 bg-transparent outline-none text-[14.5px] text-[#0e1c47] placeholder:text-slate-400"
                required
              />
              {isUsdt && numAmount > 0 && (
                <span className="text-[12px] font-extrabold text-[#059669] shrink-0 whitespace-nowrap">
                  ≈ ৳{formatBDT(convertedBdt)}
                </span>
              )}
            </div>
            {isUsdt && numAmount > 0 && (
              <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-slate-600 px-1">
                <span>
                  {isEn ? `Fee (${feePct}%):` : `ফি (${feePct}%):`} <b>${feeValue}</b>
                </span>
                <span className="text-[#059669] font-bold">
                  {isEn ? 'Net:' : 'পাবেন:'} ${receiveValue} (≈ ৳{formatBDT(receiveBdt)})
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="text-[13px] font-bold text-[#0e1c47] block mb-1.5">Withdrawal Password</label>
            <div className="flex items-center gap-2.5 h-[46px] px-3.5 rounded-xl border border-slate-200 bg-white">
              <Lock className="w-4 h-4 text-[#0e1c47] shrink-0" fill="#334155" />
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your withdrawal password"
                className="flex-1 bg-transparent outline-none text-[14.5px] text-[#0e1c47] placeholder:text-slate-400"
                required
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="text-slate-600 cursor-pointer"
                aria-label="Toggle password"
              >
                {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {numAmount > 0 && (
            <div className="rounded-xl bg-[#f8fafc] border border-slate-200 px-3.5 py-2.5 space-y-1.5 text-[12.5px]">
              <div className="flex items-center justify-between text-slate-600 gap-2">
                <span>{isEn ? 'Withdraw Amount' : 'উত্তোলনের পরিমাণ'}</span>
                <span className="font-bold text-[#0e1c47] text-right">
                  {isUsdt ? (
                    <>
                      ${formatBDT(numAmount)}{' '}
                      <span className="text-[11px] font-semibold text-slate-500">
                        (≈ ৳{formatBDT(convertedBdt)})
                      </span>
                    </>
                  ) : (
                    `৳${formatBDT(numAmount)}`
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between text-rose-600 gap-2">
                <span>{isEn ? `Service Fee (${feePct}%)` : `সার্ভিস ফি (${feePct}%)`}</span>
                <span className="font-bold">
                  {isUsdt ? `-$${formatBDT(feeValue)}` : `-৳${formatBDT(feeValue)}`}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1.5 border-t border-slate-200 text-[#059669] text-[13.5px] gap-2">
                <span className="font-bold">{isEn ? 'You will receive' : 'আপনি পাবেন'}</span>
                <span className="font-extrabold text-right">
                  {isUsdt ? (
                    <>
                      ${formatBDT(receiveValue)}{' '}
                      <span className="text-[11px] font-semibold text-emerald-700">
                        (≈ ৳{formatBDT(receiveBdt)})
                      </span>
                    </>
                  ) : (
                    `৳${formatBDT(receiveValue)}`
                  )}
                </span>
              </div>
              {isUsdt && (
                <div className="text-[11px] text-slate-500 text-right pt-0.5">
                  {isEn
                    ? `Deducted from balance: ৳${formatBDT(convertedBdt)} (1 USDT = ৳${usdtRate})`
                    : `অ্যাকাউন্ট থেকে কাটা হবে: ৳${formatBDT(convertedBdt)} (1 USDT = ৳${usdtRate})`}
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[46px] rounded-full bg-gradient-to-r from-[#ff2c3f] to-[#eb1224] text-white font-bold text-[16px] shadow-md active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Processing...' : 'Withdraw'}
          </button>
        </div>

        {/* Rules */}
        <div className="space-y-2 px-1 text-[13px] text-[#1e293b]">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#ef1427] shrink-0 mt-0.5" fill="#ef1427" stroke="white" />
            <span>Minimum withdrawal for bKash / Nagad is ৳{minBdt}.</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#ef1427] shrink-0 mt-0.5" fill="#ef1427" stroke="white" />
            <span>Minimum withdrawal for USDT is {minUsdt} USDT.</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#ef1427] shrink-0 mt-0.5" fill="#ef1427" stroke="white" />
            <span>Withdraw time {hours}. Withdrawal fee {feePct}%.</span>
          </div>
        </div>
      </form>
    </div>
  )
}
