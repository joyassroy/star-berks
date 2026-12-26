'use client'

import React, { useState, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight, ChevronDown, Wallet, User, Plus, Lock, ShieldCheck, Check } from 'lucide-react'
import { NagadIcon, BkashIcon, UsdtIcon } from '@/components/BrandAssets'

const WALLET_OPTIONS = [
  { value: 'Nagad', label: 'Nagad' },
  { value: 'bKash', label: 'bKash' },
  { value: 'USDT (TRC-20)', label: 'USDT (TRC-20)' },
  { value: 'USDT (BEP-20)', label: 'USDT (BEP-20)' },
]

function WalletLogo({ type, size = 24 }) {
  const low = String(type || '').toLowerCase()
  if (low.includes('nagad')) return <NagadIcon size={size} />
  if (low.includes('bkash')) return <BkashIcon size={size} />
  if (low.includes('usdt')) return <UsdtIcon size={size} variant="emerald" />
  return <Wallet className="w-5 h-5 text-[#ef1427] shrink-0" />
}

export default function WalletScreen({ user, lang = 'বাংলা', onBack, onRefresh, showToast }) {
  const isEn = lang === 'English'
  const [walletType, setWalletType] = useState(user?.boundWallet?.walletType || '')
  const [accountAddress, setAccountAddress] = useState(user?.boundWallet?.accountAddress || '')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const isBound = Boolean(user?.boundWallet)

  async function handleBind(e) {
    e.preventDefault()
    if (isBound) {
      showToast('Account is already bound. Contact admin to modify.', 'error')
      return
    }
    if (!walletType || !accountAddress) {
      showToast('Select E-Wallet and enter account number / USDT address.', 'error')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletType, accountAddress }),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Could not bind account.', 'error')
        return
      }
      showToast('E-Wallet bound successfully!', 'success')
      await onRefresh()
    } catch {
      showToast('Network error.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col bg-[#f5f6fa] pb-28">
      {/* Header */}
      <div className="bg-white h-13 px-3 flex items-center justify-between border-b border-slate-100">
        <button
          type="button"
          onClick={onBack}
          className="w-8 h-8 rounded-lg bg-[#fff2f3] text-[#ef1427] flex items-center justify-center cursor-pointer"
          aria-label="Back"
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={2.5} />
        </button>
        <h1 className="text-[20px] font-extrabold text-[#ef1427]">{isEn ? 'Wallet' : 'ওয়ালেট'}</h1>
        <div className="w-8" />
      </div>

      <div className="p-3 space-y-3.5">
        {/* Red E-Wallet banner */}
        <div className="gradient-red-card rounded-2xl p-4 text-white flex items-center gap-3 shadow-md relative overflow-hidden">
          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-[#ef1427] shrink-0 shadow-sm">
            <Wallet className="w-6 h-6" fill="#ef1427" stroke="#ef1427" />
          </div>
          <div className="flex-1 min-w-0 z-10">
            <div className="text-[16px] font-extrabold">{isEn ? 'E-Wallet' : 'ই-ওয়ালেট'}</div>
            <div className="text-[12px] text-white/90 leading-snug mt-0.5">
              {isEn
                ? 'Use bKash or Nagad or USDT for local currency withdrawals'
                : 'উত্তোলনের জন্য বিকাশ, নগদ অথবা USDT অ্যাকাউন্ট যুক্ত করুন'}
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-white shrink-0 z-10" />
        </div>

        {/* Bind Account Card */}
        <form onSubmit={handleBind} className="bg-white rounded-2xl p-4 shadow-card border border-slate-100 space-y-3">
          <div>
            <h2 className="text-[16px] font-extrabold text-[#0e1c47]">{isEn ? 'Bind Account' : 'অ্যাকাউন্ট যুক্ত করুন'}</h2>
            <p className="text-[12.5px] text-slate-500 mt-0.5">
              {isEn
                ? 'Link your e-wallet account to withdraw easily.'
                : 'সহজে উত্তোলন করতে আপনার ই-ওয়ালেট অ্যাকাউন্ট যুক্ত করুন।'}
            </p>
          </div>

          {isBound ? (
            <div className="rounded-xl bg-[#fff1f2] border border-[#fecdd3] p-3.5 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase text-[#ef1427]">
                  {user.boundWallet.walletType} ({isEn ? 'Bound' : 'যুক্ত'})
                </div>
                <div className="text-[15px] font-extrabold text-[#0e1c47] mt-0.5">
                  {user.boundWallet.maskedAddress}
                </div>
              </div>
              <ShieldCheck className="w-6 h-6 text-[#059669]" />
            </div>
          ) : (
            <>
              <div ref={dropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((o) => !o)}
                  className="w-full flex items-center justify-between gap-2.5 h-[48px] px-3.5 rounded-xl border border-slate-200 bg-white cursor-pointer hover:border-[#ef1427]/60 transition-colors"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <WalletLogo type={walletType} size={24} />
                    <span className={`text-[14px] font-medium truncate ${walletType ? 'text-[#0e1c47]' : 'text-slate-400'}`}>
                      {walletType || (isEn ? 'Select E-Wallet' : 'ই-ওয়ালেট নির্বাচন করুন')}
                    </span>
                  </span>
                  <ChevronDown className={`w-4.5 h-4.5 text-[#ef1427] shrink-0 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute left-0 right-0 top-[54px] z-30 bg-white border border-slate-200 rounded-xl shadow-[0_12px_30px_rgba(0,0,0,0.12)] overflow-hidden py-1">
                    {WALLET_OPTIONS.map((opt) => {
                      const active = walletType === opt.value
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setWalletType(opt.value)
                            setDropdownOpen(false)
                          }}
                          className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left text-[14px] font-semibold transition-colors cursor-pointer ${
                            active ? 'bg-[#fff2f3] text-[#ef1427]' : 'text-[#0e1c47] hover:bg-slate-50'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <WalletLogo type={opt.value} size={26} />
                            <span>{opt.label}</span>
                          </span>
                          {active && <Check className="w-4 h-4 text-[#ef1427]" strokeWidth={2.6} />}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2.5 h-[48px] px-3.5 rounded-xl border border-slate-200 bg-white">
                <User className="w-5 h-5 text-[#ef1427] shrink-0" fill="#ef1427" />
                <input
                  type="text"
                  value={accountAddress}
                  onChange={(e) => setAccountAddress(e.target.value)}
                  placeholder={isEn ? 'Enter bKash / Nagad / USDT address' : 'বিকাশ / নগদ নম্বর বা USDT অ্যাড্রেস লিখুন'}
                  className="flex-1 bg-transparent outline-none text-[14px] text-[#0e1c47] placeholder:text-slate-400"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-[46px] rounded-full bg-gradient-to-r from-[#ff2d3f] to-[#eb1224] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-60"
              >
                <span className="w-5 h-5 rounded-full bg-white text-[#ef1427] flex items-center justify-center">
                  <Plus className="w-3.5 h-3.5" strokeWidth={3} />
                </span>
                {loading ? (isEn ? 'Binding...' : 'যুক্ত হচ্ছে...') : (isEn ? 'Bind Account' : 'অ্যাকাউন্ট যুক্ত করুন')}
              </button>
            </>
          )}

          <div className="flex items-center justify-center gap-1.5 text-[11.5px] text-slate-500 pt-0.5">
            <Lock className="w-3.5 h-3.5" />
            {isEn ? 'Your information is secure and encrypted' : 'আপনার তথ্য সম্পূর্ণ নিরাপদ ও সুরক্ষিত'}
          </div>
        </form>

        {/* Security Priority Card */}
        <div className="bg-[#fff1f2] rounded-2xl p-4 border border-[#ffe0e3] flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#ef1427] text-white flex items-center justify-center shrink-0 shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[14px] font-extrabold text-[#0e1c47]">
              {isEn ? 'Your Security is Our Priority' : 'আপনার নিরাপত্তাই আমাদের অগ্রাধিকার'}
            </div>
            <p className="text-[12px] text-slate-600 leading-snug mt-0.5">
              {isEn
                ? 'Your account information is encrypted and protected with bank-level security.'
                : 'আপনার অ্যাকাউন্টের তথ্য এনক্রিপ্টেড এবং উচ্চ নিরাপত্তায় সংরক্ষিত।'}
            </p>
          </div>
        </div>

        {/* Important Information Card */}
        <div className="bg-white rounded-2xl p-4 shadow-card border border-slate-100">
          <h3 className="text-[15px] font-extrabold text-[#0e1c47] mb-3.5">
            {isEn ? 'Important Information' : 'গুরুত্বপূর্ণ তথ্য'}
          </h3>
          <div className="space-y-3.5 relative">
            <div className="absolute left-[11px] top-3 bottom-3 border-l border-dashed border-[#ef1427]/40" />
            {(isEn
              ? [
                  ['01', 'For local currency withdrawals, bKash and Nagad are accepted.'],
                  ['02', 'For crypto withdrawals, provide a valid USDT (TRC-20) or USDT (BEP-20) address.'],
                  ['03', 'One-Time Setup: For your security, account details can only be bound once. To modify an existing account, admin permission is required.'],
                  ['04', 'Please double-check your account number or address before confirming.'],
                ]
              : [
                  ['01', 'টাকা উত্তোলনের জন্য বিকাশ ও নগদ গ্রহণযোগ্য।'],
                  ['02', 'ক্রিপ্টো উত্তোলনের জন্য সঠিক USDT (TRC-20) বা USDT (BEP-20) অ্যাড্রেস দিন।'],
                  ['03', 'এককালীন সেটআপ: নিরাপত্তার জন্য অ্যাকাউন্ট একবারই যুক্ত করা যায়। পরিবর্তনের জন্য অ্যাডমিনের অনুমতি লাগবে।'],
                  ['04', 'নিশ্চিত করার আগে আপনার নম্বর বা অ্যাড্রেস ভালোভাবে যাচাই করে নিন।'],
                ]
            ).map(([num, text]) => (
              <div key={num} className="flex items-start gap-3 relative z-10">
                <span className="w-6 h-6 rounded-full bg-[#ef1427] text-white text-[10.5px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                  {num}
                </span>
                <p className="text-[12.5px] text-[#334155] leading-relaxed border-b border-slate-100 pb-2.5 flex-1">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
