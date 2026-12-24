'use client'

import React, { useState } from 'react'
import { ChevronLeft, RefreshCw, X, ChevronDown, ChevronUp, BookOpen, Wallet, Copy } from 'lucide-react'
import { NagadIcon, BkashIcon, UsdtIcon } from '@/components/BrandAssets'
import { formatBDT } from '@/lib/i18n'

const BDT_PRESETS = [
  { label: '৳ 1K', value: 1000 },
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

export default function DepositScreen({
  user,
  settings = {},
  paymentMethods = [],
  onBack,
  onRefresh,
  onSuccessHistory,
  showToast,
}) {
  const [method, setMethod] = useState('Nagad')
  const [bdtAmount, setBdtAmount] = useState('1000')
  const [usdAmount, setUsdAmount] = useState('10')
  const [showInstructions, setShowInstructions] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const rate = Number(settings.usdt_rate || RATE)
  const isUsdt = method === 'USDT'
  const numericBdt = Number(bdtAmount || 0)
  const numericUsd = Number(usdAmount || 0)
  const convertedBdt = Math.round(numericUsd * rate)

  const activeAccounts = paymentMethods.filter(
    (p) => String(p.method).toLowerCase() === method.toLowerCase()
  )

  function copyAccount(val, label) {
    navigator.clipboard?.writeText(val).catch(() => {})
    showToast(`${label} copied: ${val}`, 'success')
  }

  async function handleDeposit() {
    const amount = isUsdt ? numericUsd : numericBdt
    if (!amount || amount <= 0) {
      showToast('Please enter a valid deposit amount.', 'error')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method, amount }),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Deposit failed.', 'error')
        return
      }
      showToast(`Deposit order created (${data.deposit.display_amount}) - Pending confirmation.`, 'success')
      await onRefresh()
      onSuccessHistory()
    } catch {
      showToast('Network error.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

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

          {/* Translucent wallet graphic + stars */}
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

        {/* Dynamic Receiving Accounts from Admin */}
        {activeAccounts.length > 0 && (
          <div className="bg-white rounded-2xl p-3.5 shadow-card border border-slate-100 space-y-2">
            <div className="text-[13px] font-bold text-[#0e1c47]">
              Official {method} Receiving Accounts
            </div>
            {activeAccounts.map((acc) => (
              <div
                key={acc.id}
                className="flex items-center justify-between gap-2 bg-[#fff5f6] border border-[#ffd8dc] rounded-xl px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[#ef1427]">
                    {acc.label} · {acc.channel}
                  </div>
                  <div className="text-[13px] font-extrabold text-[#0e1c47] font-mono break-all">
                    {acc.account_value}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyAccount(acc.account_value, acc.label)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#ef1427] text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer active:scale-95"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
              </div>
            ))}
          </div>
        )}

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
          disabled={submitting}
          onClick={handleDeposit}
          className="h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#ff2c3f] to-[#ef1427] text-white font-bold text-[14px] shrink-0 shadow-md active:scale-95 transition-transform cursor-pointer disabled:opacity-60"
        >
          {submitting
            ? 'Submitting...'
            : isUsdt
            ? 'Deposit'
            : `Deposit ৳${formatBDT(numericBdt)}`}
        </button>
      </div>
    </div>
  )
}
