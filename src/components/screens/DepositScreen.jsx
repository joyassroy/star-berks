'use client'

import React, { useState, useEffect } from 'react'
import {
  ChevronLeft,
  RefreshCw,
  X,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Wallet,
  Copy,
  Check,
  Clock,
  ShieldCheck,
  Megaphone,
  Lightbulb,
  Send,
  Smartphone,
  List,
  User,
  CheckCircle2,
  Globe,
  Upload,
} from 'lucide-react'
import { NagadIcon, BkashIcon, UsdtIcon } from '@/components/BrandAssets'
import { formatBDT } from '@/lib/i18n'

const BDT_PRESETS = [
  { label: '৳ 1,250', value: 1250 },
  { label: '৳ 2K', value: 2000 },
  { label: '৳ 3K', value: 3000 },
  { label: '৳ 5K', value: 5000 },
  { label: '৳ 10K', value: 10000 },
  { label: '৳ 15K', value: 15000 },
  { label: '৳ 20K', value: 20000 },
]

const USD_PRESETS = [
  { label: '$10', value: 10 },
  { label: '$50', value: 50 },
  { label: '$100', value: 100 },
  { label: '$300', value: 300 },
  { label: '$500', value: 500 },
  { label: '$1K', value: 1000 },
  { label: '$2K', value: 2000 },
  { label: '$3K', value: 3000 },
  { label: '$5K', value: 5000 },
  { label: '$10K', value: 10000 },
  { label: '$20K', value: 20000 },
  { label: '$50K', value: 50000 },
]

const RATE = 127
const BDT_TIMER_SECONDS = 359 // 05:59
const USDT_TIMER_SECONDS = 899 // 14:59

function formatTimer(sec) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function DepositScreen({
  user,
  settings = {},
  paymentMethods = [],
  onBack,
  onRefresh,
  onSuccessHistory,
  showToast,
}) {
  const [step, setStep] = useState('select') // 'select' | 'checkout'
  const [method, setMethod] = useState('Nagad')
  const [bdtAmount, setBdtAmount] = useState('1250')
  const [usdAmount, setUsdAmount] = useState('10')
  const [showInstructions, setShowInstructions] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  // Checkout state
  const [selectedAccIndex, setSelectedAccIndex] = useState(0)
  const [txid, setTxid] = useState('')
  const [proofImage, setProofImage] = useState('')
  const [uploadingProof, setUploadingProof] = useState(false)
  const [copied, setCopied] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(BDT_TIMER_SECONDS)

  const rate = Number(settings.usdt_rate || RATE)
  const isUsdt = method === 'USDT'
  const numericBdt = Number(bdtAmount || 0)
  const numericUsd = Number(usdAmount || 0)
  const convertedBdt = Math.round(numericUsd * rate)

  // Auto-rotate across all active accounts that have not reached their max_limit
  const activeAccounts = paymentMethods.filter(
    (p) => String(p.method).toLowerCase() === method.toLowerCase()
  )
  const eligibleAccounts = activeAccounts.filter(
    (p) =>
      !p.max_limit ||
      Number(p.max_limit) <= 0 ||
      Number(p.used_amount || 0) < Number(p.max_limit)
  )
  const pool = eligibleAccounts.length > 0 ? eligibleAccounts : activeAccounts

  const [rotIndex, setRotIndex] = useState(0)

  useEffect(() => {
    if (step === 'checkout') return
    if (typeof window === 'undefined') return
    try {
      const key = `edp_pay_rot_${method.toLowerCase()}`
      const next = (Number(sessionStorage.getItem(key) || 0) + 1) % 100000
      sessionStorage.setItem(key, String(next))
      setRotIndex(next)
    } catch {
      // ignore storage errors
    }
  }, [method, step])

  const availableAccount = pool.length > 0 ? pool[rotIndex % pool.length] : null

  const currentAccount = availableAccount || {
    label: `${method} Official`,
    account_value: isUsdt ? 'TX9aJexoGreenEnergyTRC20Wallet8899' : '01700-112233',
    channel: isUsdt ? 'TRC20' : 'sendmoney',
  }

  useEffect(() => {
    if (step !== 'checkout') return
    if (secondsLeft <= 0) return
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [step, secondsLeft])

  function handleProceedToCheckout() {
    const amount = isUsdt ? numericUsd : numericBdt
    if (!amount || amount <= 0) {
      showToast('Please enter a valid deposit amount.', 'error')
      return
    }
    if (isUsdt && amount < 10) {
      showToast('Minimum USDT deposit is $10.', 'error')
      return
    }
    if (!isUsdt && amount < 1250) {
      showToast('Minimum deposit amount for bKash / Nagad is ৳1,250.', 'error')
      return
    }
    setSelectedAccIndex(0)
    setTxid('')
    setProofImage('')
    setCopied(false)
    setSecondsLeft(isUsdt ? USDT_TIMER_SECONDS : BDT_TIMER_SECONDS)
    setStep('checkout')
  }

  async function handleProofUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingProof(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/deposit/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Screenshot upload failed.', 'error')
        return
      }
      setProofImage(data.url)
      showToast('Screenshot uploaded!')
    } catch {
      showToast('Upload failed. Please try again.', 'error')
    } finally {
      setUploadingProof(false)
      e.target.value = ''
    }
  }

  function handleCopyAddress(val) {
    navigator.clipboard?.writeText(val).catch(() => {})
    setCopied(true)
    showToast('Copied to clipboard!')
    setTimeout(() => setCopied(false), 1800)
  }

  async function handleConfirmPayment(e) {
    e.preventDefault()
    if (secondsLeft <= 0) {
      showToast('Payment session expired. Please try again.', 'error')
      return
    }
    if (isUsdt) {
      if (!proofImage) {
        showToast('Please upload your USDT payment screenshot.', 'error')
        return
      }
    } else {
      const cleanTxid = txid.trim().toUpperCase().replace(/\s+/g, '')
      const isBkashMethod = method.toLowerCase().includes('bkash')
      const minLen = 8
      const maxLen = isBkashMethod ? 12 : 15
      if (!/^[A-Z0-9]+$/.test(cleanTxid) || cleanTxid.length < minLen || cleanTxid.length > maxLen) {
        showToast(
          isBkashMethod
            ? 'সঠিক bKash TrxID দিন (৮-১২ অক্ষরের ইংরেজি অক্ষর ও সংখ্যা, সাধারণত ১০ অক্ষর)।'
            : 'সঠিক Nagad TxnID দিন (৮-১৫ অক্ষরের ইংরেজি অক্ষর ও সংখ্যা, সাধারণত ১০-১২ অক্ষর)।',
          'error'
        )
        return
      }
    }

    setSubmitting(true)
    try {
      const amount = isUsdt ? numericUsd : numericBdt
      const res = await fetch('/api/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method,
          amount,
          txid: isUsdt ? null : txid.trim().toUpperCase().replace(/\s+/g, ''),
          proof_image: isUsdt ? proofImage : null,
          channel: currentAccount.channel,
          target_account: currentAccount.account_value,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Deposit failed.', 'error')
        return
      }
      showToast('Deposit submitted successfully!')
      await onRefresh()
      onSuccessHistory()
    } catch {
      showToast('Network error. Please try again.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // ===================== STEP 2: CHECKOUT PAGE WITH TIMER =====================
  if (step === 'checkout') {
    const expired = secondsLeft <= 0
    const amountTitle = isUsdt ? `${numericUsd} USDT` : `BDT ${numericBdt.toLocaleString()}`
    const dialCode = method.toLowerCase() === 'bkash' ? '*247#' : '*167#'
    const upperMethod = method.toUpperCase()

    return (
      <div className="flex-1 flex flex-col bg-[#f5f8fd] pb-8">
        {/* Top bar */}
        <div className="bg-white h-13 px-3 flex items-center justify-between border-b border-slate-100 sticky top-0 z-20">
          <button
            type="button"
            onClick={() => setStep('select')}
            className="p-1.5 text-[#0e1c47] cursor-pointer"
            aria-label="Back"
          >
            <ChevronLeft className="w-6 h-6" strokeWidth={2.4} />
          </button>
          <h1 className="text-[17px] font-bold text-[#0e1c47]">
            {isUsdt ? 'USDT Payment' : `${method} Payment`}
          </h1>
          <div className="w-9" />
        </div>

        <form onSubmit={handleConfirmPayment} className="p-3.5 space-y-3.5">
          {/* Amount & Countdown Timer Card */}
          <div className="flex items-center justify-between gap-2 bg-white rounded-2xl p-3.5 shadow-card border border-blue-50">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#ebf4ff] text-[#0066ff] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="text-[22px] font-extrabold text-[#0b1b3a] leading-tight">
                  {amountTitle}
                </div>
                <div className="text-[11.5px] font-medium text-slate-500 mt-0.5">
                  Do not send less or more than this amount
                </div>
              </div>
            </div>

            <div
              className={`px-3 py-2 rounded-xl flex items-center gap-1.5 font-extrabold text-[15px] tabular-nums shrink-0 border ${
                expired
                  ? 'bg-rose-50 text-rose-600 border-rose-200'
                  : secondsLeft < 60
                  ? 'bg-amber-50 text-amber-600 border-amber-200 animate-pulse'
                  : 'bg-[#eef5ff] text-[#0066ff] border-[#d6e6ff]'
              }`}
            >
              <Clock className="w-4 h-4" strokeWidth={2.4} />
              {formatTimer(secondsLeft)}
            </div>
          </div>

          {/* Warning Banner */}
          <div className="bg-[#fff3ec] border border-[#ffdcc8] rounded-2xl px-3.5 py-3 flex items-start gap-2.5">
            <Megaphone className="w-5 h-5 text-[#f97316] shrink-0 mt-0.5" />
            <p className="text-[12.5px] font-semibold text-[#7c2d12] leading-snug">
              If you change the transfer amount ({amountTitle}), your payment cannot be credited automatically.
              {isUsdt && (
                <span className="block mt-0.5 text-[11.5px] text-[#9a3412]">
                  Estimated credit: ৳{convertedBdt.toLocaleString()} BDT (1 USD = {rate} BDT)
                </span>
              )}
            </p>
          </div>

          {/* Wallet No / Address Card */}
          <div className="bg-white rounded-2xl p-4 shadow-card border border-slate-100 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#f8fafc] border border-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                {isUsdt ? (
                  <UsdtIcon size={32} variant="emerald" />
                ) : method.toLowerCase() === 'bkash' ? (
                  <BkashIcon size={36} />
                ) : (
                  <NagadIcon size={36} />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-extrabold text-[#0b1b3a]">
                  {isUsdt ? 'Wallet Address' : 'Wallet No'}{' '}
                  <span className="text-[#ef1427]">*</span>
                </div>
                <p className="text-[12px] text-slate-600 mt-0.5">
                  {isUsdt ? (
                    <>
                      Send only <b className="text-[#0066ff]">USDT ({currentAccount.channel})</b> to this address
                    </>
                  ) : (
                    <>
                      This {upperMethod} number accepts{' '}
                      <b className="text-[#0066ff] capitalize">{currentAccount.channel || 'Send Money'}</b> only
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* USDT: Show ALL wallet addresses stacked vertically | bKash/Nagad: Single auto-switched number */}
            {isUsdt ? (
              <div className="space-y-2.5">
                {(activeAccounts.length > 0 ? activeAccounts : [currentAccount]).map((acc, idx) => (
                  <div
                    key={acc.id || idx}
                    className="rounded-xl border border-[#d6e6ff] bg-[#f8fbff] p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-extrabold text-[#0055dd]">
                        {acc.label}
                      </span>
                      <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#e6f2ff] text-[#0066ff]">
                        {acc.channel}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-white border border-slate-200 rounded-lg px-3 h-[42px] flex items-center min-w-0">
                        <span className="text-[12.5px] font-extrabold text-[#0b1b3a] font-mono break-all leading-tight select-all">
                          {acc.account_value}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyAddress(acc.account_value)}
                        className="w-[42px] h-[42px] rounded-lg bg-[#e9fbf0] border border-[#bbf7d0] text-[#059669] flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
                        aria-label={`Copy ${acc.label}`}
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-[#f1f5f9] border border-slate-200 rounded-xl px-3.5 h-[48px] flex items-center min-w-0">
                  <span className="text-[15px] font-extrabold text-[#0b1b3a] font-mono truncate select-all">
                    {currentAccount.account_value}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyAddress(currentAccount.account_value)}
                  className="w-[48px] h-[48px] rounded-xl bg-[#e9fbf0] border border-[#bbf7d0] text-[#059669] flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
                  aria-label="Copy address"
                >
                  {copied ? <Check className="w-5 h-5" strokeWidth={2.6} /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
            )}
          </div>

          {/* 4-Step Visual Instructions */}
          <div>
            <div className="flex items-center gap-2 mb-2.5 px-0.5">
              <span className="w-1 h-4 rounded-full bg-[#0066ff]" />
              <h2 className="text-[14.5px] font-extrabold text-[#0b1b3a]">
                {isUsdt ? 'USDT Transfer Steps' : 'Send Money Steps'}
              </h2>
            </div>

            <div className="bg-white rounded-2xl p-3.5 shadow-card border border-slate-100">
              {isUsdt ? (
                <div className="grid grid-cols-4 gap-1 text-center">
                  <StepBox num="1" label="Open" sub="Crypto App" icon={Smartphone} />
                  <StepBox num="2" label="Network" sub={currentAccount.channel || 'TRC20'} icon={Globe} />
                  <StepBox num="3" label="Paste" sub="Addr & Amt" icon={Wallet} />
                  <StepBox num="4" label="Copy" sub="TxID Hash" icon={CheckCircle2} green />
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-1 text-center">
                  <StepBox num="1" label="Dial" sub={dialCode} icon={Smartphone} />
                  <StepBox num="2" label="Select" sub="Send Money" icon={List} />
                  <StepBox num="3" label="Enter" sub="No & Amount" icon={User} />
                  <StepBox num="4" label="Confirm" sub="With PIN" icon={CheckCircle2} green />
                </div>
              )}
            </div>
          </div>

          {/* Light-Blue Remember Tip */}
          <div className="bg-[#eef6ff] border border-[#d6e8ff] rounded-2xl px-3.5 py-3 flex items-start gap-2.5">
            <Lightbulb className="w-5 h-5 text-[#f59e0b] shrink-0 mt-0.5" fill="#fde68a" />
            <p className="text-[12px] text-[#1e3a8a] leading-relaxed">
              <b className="text-[#0055dd]">Remember:</b>{' '}
              {isUsdt
                ? `Always verify the network (${currentAccount.channel}) before sending USDT. Sending via the wrong network may result in permanent loss.`
                : `First dial ${dialCode} and select Send Money, then enter the exact number and amount to complete your transaction.`}
            </p>
          </div>

          {/* USDT: Payment Screenshot Upload | Nagad & bKash: Required TxID Input */}
          {isUsdt ? (
            <div className="bg-white rounded-2xl p-4 shadow-card border border-slate-100 space-y-3">
              <label className="text-[13.5px] font-extrabold text-[#0b1b3a] block">
                Upload USDT Payment Screenshot <span className="text-[#0066ff]">(Required)</span>
              </label>

              {proofImage ? (
                <div className="space-y-2">
                  <div className="rounded-xl overflow-hidden border border-emerald-200 bg-slate-50">
                    <img
                      src={proofImage}
                      alt="USDT payment proof"
                      className="w-full max-h-[220px] object-contain"
                    />
                  </div>
                  <label className="w-full h-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0e1c47] font-bold text-[12.5px] flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    {uploadingProof ? 'Uploading...' : 'Change Screenshot'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={expired || uploadingProof}
                      onChange={handleProofUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              ) : (
                <label className="w-full py-6 px-4 rounded-xl border-2 border-dashed border-[#8cc5f8] bg-[#f4f9ff] hover:bg-[#eaf4ff] flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors">
                  <div className="w-11 h-11 rounded-full bg-[#0066ff]/10 text-[#0066ff] flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="text-[13px] font-bold text-[#0b1b3a]">
                    {uploadingProof ? 'Uploading screenshot...' : 'Tap to upload payment screenshot'}
                  </div>
                  <div className="text-[11px] text-slate-500">PNG, JPG up to 6MB</div>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={expired || uploadingProof}
                    onChange={handleProofUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-4 shadow-card border border-slate-100 space-y-2.5">
              <label className="text-[13.5px] font-extrabold text-[#0b1b3a] block">
                Enter {method} TrxID <span className="text-[#0066ff]">(Required)</span>
              </label>
              <input
                type="text"
                value={txid}
                maxLength={method.toLowerCase().includes('bkash') ? 12 : 15}
                onChange={(e) => setTxid(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                disabled={expired}
                placeholder={
                  method.toLowerCase().includes('bkash')
                    ? 'e.g. 9G78HJK21M (10 chars)'
                    : 'e.g. 72A8B9C1D2E (10-12 chars)'
                }
                className="w-full h-[46px] px-3.5 rounded-xl border border-slate-200 bg-[#f8fafc] outline-none focus:border-[#0066ff] text-[14px] font-semibold uppercase tracking-wide text-[#0b1b3a] placeholder:text-slate-400 placeholder:normal-case placeholder:tracking-normal disabled:opacity-60"
                required
              />
              <div className="text-[11px] text-slate-500">
                {method.toLowerCase().includes('bkash')
                  ? 'bKash TrxID সাধারণত ১০ অক্ষরের (৮–১২ অক্ষর, শুধু ইংরেজি অক্ষর ও সংখ্যা)।'
                  : 'Nagad TxnID সাধারণত ১০–১২ অক্ষরের (৮–১৫ অক্ষর, শুধু ইংরেজি অক্ষর ও সংখ্যা)।'}
              </div>
            </div>
          )}

          {/* Submit / Expired Button */}
          {expired ? (
            <button
              type="button"
              onClick={() => setStep('select')}
              className="w-full h-[48px] rounded-xl bg-rose-600 text-white font-bold text-[15px] shadow-md cursor-pointer"
            >
              Session Expired — Start Again
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-[48px] rounded-xl bg-gradient-to-r from-[#0066ff] to-[#008cff] text-white font-bold text-[16px] shadow-[0_6px_18px_rgba(0,102,255,0.3)] flex items-center justify-center gap-2 active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Submitting...' : 'Confirm Payment'}
            </button>
          )}

          {/* Bottom Green Security Card */}
          <div className="bg-[#ecfdf5] border border-[#bbf7d0] rounded-2xl p-3.5 space-y-2.5 text-[12px] text-[#065f46]">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4.5 h-4.5 text-[#10b981] shrink-0 mt-0.5" fill="#10b981" stroke="white" />
              <span>
                <b>Reminder:</b> Enter the exact Transaction ID accurately, otherwise your deposit bonus or credit cannot be approved.
              </span>
            </div>
            <div className="flex items-start gap-2.5 pt-2 border-t border-[#bbf7d0]/70">
              <ShieldCheck className="w-4.5 h-4.5 text-[#0f172a] shrink-0 mt-0.5" />
              <span>
                <b>Your security comes first.</b> {upperMethod} deposits are protected and manually verified.
              </span>
            </div>
          </div>
        </form>
      </div>
    )
  }

  // ===================== STEP 1: AMOUNT & METHOD SELECT =====================
  return (
    <div className="flex-1 flex flex-col bg-[#f5f6fa] pb-24">
      {/* Header */}
      <div className="bg-white h-13 px-3 flex items-center justify-between border-b border-slate-100 sticky top-0 z-20">
        <button type="button" onClick={onBack} className="p-1.5 text-[#0e1c47] cursor-pointer" aria-label="Back">
          <ChevronLeft className="w-6 h-6" strokeWidth={2.4} />
        </button>
        <h1 className="text-[19px] font-bold text-[#0e1c47]">Deposit</h1>
        <div className="w-9" />
      </div>

      <div className="p-3 space-y-3.5">
        {/* Red Balance Card */}
        <div className="gradient-red-card rounded-2xl p-5 text-white relative overflow-hidden shadow-[0_8px_22px_rgba(239,20,39,0.28)]">
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-white/95 text-[14px] font-medium">
              <span className="w-5 h-5 rounded bg-yellow-400/90 inline-flex items-center justify-center text-[#c90d1b]">
                <Wallet className="w-3.5 h-3.5" />
              </span>
              Balance
            </div>
            <div className="mt-2.5 flex items-center gap-2.5">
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
          <div className="mt-4 flex justify-end gap-1.5 text-white text-sm tracking-wider">
            <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
          </div>
        </div>

        {/* 3 Method Tabs */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => setMethod('Nagad')}
            className={`rounded-2xl py-3 px-2 flex flex-col items-center gap-1.5 border transition-all cursor-pointer ${
              method === 'Nagad'
                ? 'bg-[#fff2f3] border-[#ef1427] text-[#ef1427] shadow-sm'
                : 'bg-white border-transparent text-[#1f2937] shadow-card'
            }`}
          >
            <NagadIcon size={38} />
            <span className="text-[13px] font-semibold">Nagad</span>
          </button>

          <button
            type="button"
            onClick={() => setMethod('bKash')}
            className={`rounded-2xl py-3 px-2 flex flex-col items-center gap-1.5 border transition-all cursor-pointer ${
              method === 'bKash'
                ? 'bg-[#fff2f3] border-[#ef1427] text-[#ef1427] shadow-sm'
                : 'bg-white border-transparent text-[#1f2937] shadow-card'
            }`}
          >
            <BkashIcon size={38} />
            <span className="text-[13px] font-semibold">bKash</span>
          </button>

          <button
            type="button"
            onClick={() => setMethod('USDT')}
            className={`rounded-2xl py-3 px-2 flex flex-col items-center gap-1.5 border transition-all cursor-pointer ${
              method === 'USDT'
                ? 'bg-[#fff2f3] border-[#ef1427] text-[#ef1427] shadow-sm'
                : 'bg-white border-transparent text-[#1f2937] shadow-card'
            }`}
          >
            <UsdtIcon size={38} variant={isUsdt ? 'green' : 'emerald'} />
            <span className="text-[13px] font-semibold whitespace-nowrap">
              {isUsdt ? 'USDT' : 'USDT (TRC20)'}
            </span>
          </button>
        </div>

        {/* Amount selector card */}
        <div className="bg-white rounded-2xl p-4 shadow-card border border-slate-100">
          <div className="flex items-center gap-2 mb-3.5">
            {isUsdt ? (
              <UsdtIcon size={26} variant="green" />
            ) : (
              <div className="w-7 h-7 rounded-lg bg-[#fff0f1] text-[#ef1427] flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
            )}
            <h2 className="text-[15.5px] font-bold text-[#0e1c47]">
              {isUsdt ? 'Select amount of USD' : 'Deposit amount'}
            </h2>
          </div>

          {isUsdt ? (
            <>
              <div className="grid grid-cols-3 gap-2.5 mb-3.5">
                {USD_PRESETS.map((item) => {
                  const active = numericUsd === item.value
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setUsdAmount(String(item.value))}
                      className={`h-[42px] rounded-xl text-[14px] font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#fff1f2] border-[#ef1427] text-[#ef1427]'
                          : 'bg-white border-slate-200 text-[#ef1427]'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center gap-2.5 bg-[#f4f6fa] rounded-xl h-[48px] px-3.5 mb-2.5">
                <UsdtIcon size={24} variant="green" />
                <span className="text-[12.5px] font-semibold text-slate-500">USD</span>
                <input
                  type="number"
                  value={usdAmount}
                  onChange={(e) => setUsdAmount(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-[16px] font-bold text-[#0e1c47]"
                />
                {usdAmount && (
                  <button
                    type="button"
                    onClick={() => setUsdAmount('')}
                    className="w-6 h-6 rounded-full border border-slate-400 text-slate-500 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5 bg-[#f4f6fa] rounded-xl h-[48px] px-3.5">
                <span className="text-[22px] font-extrabold text-[#ef1427] w-6 text-center">৳</span>
                <span className="text-[12.5px] font-semibold text-slate-500">BDT</span>
                <span className="text-[16px] font-bold text-[#0e1c47]">
                  {convertedBdt.toLocaleString()}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2.5 mb-3.5">
                {BDT_PRESETS.map((item) => {
                  const active = numericBdt === item.value
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setBdtAmount(String(item.value))}
                      className={`h-[42px] rounded-xl text-[14px] font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#fff1f2] border-[#ef1427] text-[#ef1427]'
                          : 'bg-white border-slate-200 text-[#1e293b]'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center gap-2.5 bg-[#f4f6fa] rounded-xl h-[48px] px-3.5">
                <span className="text-[22px] font-extrabold text-[#ef1427] w-6 text-center">৳</span>
                <input
                  type="number"
                  value={bdtAmount}
                  onChange={(e) => setBdtAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="flex-1 bg-transparent outline-none text-[16px] font-bold text-[#0e1c47]"
                />
                {bdtAmount && (
                  <button
                    type="button"
                    onClick={() => setBdtAmount('')}
                    className="w-6 h-6 rounded-full border border-slate-400 text-slate-500 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Recharge instructions */}
        <div className="bg-white rounded-2xl p-4 shadow-card border border-slate-100">
          <button
            type="button"
            onClick={() => setShowInstructions((v) => !v)}
            className="w-full flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#fff0f1] text-[#ef1427] flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="text-[15px] font-bold text-[#0e1c47]">Recharge instructions</span>
            </div>
            {showInstructions ? (
              <ChevronUp className="w-5 h-5 text-slate-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-500" />
            )}
          </button>

          {showInstructions && (
            <div className="mt-3 pt-3 border-t border-slate-100 space-y-2 text-[13px] text-[#334155] leading-relaxed">
              <div className="flex items-start gap-2">
                <span className="text-[#ef1427] font-bold mt-0.5">◆</span>
                <span>If the transfer time is up, please fill out the deposit form again.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[#ef1427] font-bold mt-0.5">◆</span>
                <span>
                  The transfer amount must match the order you created, otherwise the money cannot be credited successfully.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Deposit Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-slate-200 px-4 py-3 flex items-center justify-between gap-3 z-30 safe-bottom shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <div className="min-w-0">
          <div className="text-[12px] text-slate-500 font-medium">
            Recharge Method · <span className="text-[#0e1c47] font-bold">{method}</span>
          </div>
          <div className="text-[12.5px] font-bold text-[#0e1c47] truncate mt-0.5">
            {isUsdt ? 'Channel: USDT(TRC20), USDT(BEP20)' : 'Payment: sendmoney'}
          </div>
        </div>

        <button
          type="button"
          onClick={handleProceedToCheckout}
          className="h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#ff2c3f] to-[#ef1427] text-white font-bold text-[14px] shrink-0 shadow-md active:scale-95 transition-transform cursor-pointer"
        >
          {isUsdt ? 'Deposit' : `Deposit ৳${formatBDT(numericBdt)}`}
        </button>
      </div>
    </div>
  )
}

function StepBox({ num, label, sub, icon: Icon, green = false }) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-0.5">
      <span
        className={`w-5 h-5 rounded-full text-white text-[11px] font-extrabold flex items-center justify-center ${
          green ? 'bg-[#10b981]' : 'bg-[#0066ff]'
        }`}
      >
        {num}
      </span>
      <div
        className={`w-11 h-11 rounded-xl border flex items-center justify-center ${
          green
            ? 'border-[#10b981] bg-[#ecfdf5] text-[#10b981]'
            : 'border-slate-200 bg-[#f8fafc] text-[#0e1c47]'
        }`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-[10.5px] font-bold text-[#0e1c47] leading-tight">{label}</div>
      <div className="text-[10px] font-medium text-slate-500 leading-tight">{sub}</div>
    </div>
  )
}
