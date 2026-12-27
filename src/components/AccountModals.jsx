'use client'

import React, { useEffect, useState } from 'react'
import { X, Copy, Check, Users, Gift, Headphones, Bell, Info, Globe, HelpCircle } from 'lucide-react'
import { formatBDT } from '@/lib/i18n'

export default function AccountModals({
  modal,
  user,
  notices = [],
  settings = {},
  onClose,
  onRefresh,
  showToast,
}) {
  if (!modal) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] bg-white rounded-t-[26px] sm:rounded-[26px] p-5 max-h-[82dvh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-100">
          <h3 className="text-[18px] font-extrabold text-[#0e1c47]">{modalTitle(modal)}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {modal === 'invite' && <InviteContent user={user} showToast={showToast} />}
        {modal === 'team' && <TeamContent />}
        {modal === 'gifts' && (
          <GiftContent settings={settings} onRefresh={onRefresh} showToast={showToast} onClose={onClose} />
        )}
        {modal === 'login-password' && (
          <PasswordForm type="login" showToast={showToast} onClose={onClose} />
        )}
        {modal === 'withdraw-password' && (
          <PasswordForm
            type="withdraw"
            hasExisting={user?.hasWithdrawPassword}
            showToast={showToast}
            onRefresh={onRefresh}
            onClose={onClose}
          />
        )}
        {modal === 'language' && (
          <LanguagePicker current={user?.language || 'বাংলা'} onRefresh={onRefresh} showToast={showToast} onClose={onClose} />
        )}
        {modal === 'notice' && <NoticeList notices={notices} />}
        {modal === 'support' && <SupportContent user={user} settings={settings} showToast={showToast} />}
        {modal === 'about' && <AboutContent />}
        {modal === 'faq' && <FaqContent />}
        {modal === 'install' && <InstallAppContent />}
      </div>
    </div>
  )
}

function modalTitle(m) {
  const map = {
    invite: 'Invite Friend & Share',
    team: 'My Team',
    gifts: 'Redeem Gift Code',
    'login-password': 'Change Login Password',
    'withdraw-password': 'Set Withdrawal Password',
    language: 'Select Language',
    notice: 'Notices & Announcements',
    support: 'Customer Service',
    about: 'About EDP Hydropower',
    faq: 'Frequently Asked Questions',
    install: 'Install EDP Hydropower App',
  }
  return map[m] || ''
}

function InviteContent({ user, showToast }) {
  const [copied, setCopied] = useState(false)
  const code = user?.refer_code || 'EDP1043'
  const link = typeof window !== 'undefined' ? `${window.location.origin}/?ref=${code}` : `https://edphydropower.com/?ref=${code}`

  function copy(text, label) {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopied(true)
    showToast(`${label} copied!`, 'success')
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="space-y-4">
      <div className="gradient-blue-card rounded-2xl p-4 text-white text-center">
        <div className="text-sm text-white/90">Your Referral Code</div>
        <div className="text-[28px] font-extrabold tracking-widest mt-1">{code}</div>
        <button
          type="button"
          onClick={() => copy(code, 'Referral code')}
          className="mt-3 inline-flex items-center gap-1.5 bg-white text-[#0b69ff] font-bold text-sm px-4 py-1.5 rounded-full cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          Copy Code
        </button>
      </div>
      <div className="bg-slate-50 rounded-xl p-3 text-xs break-all text-slate-600 flex items-center justify-between gap-2">
        <span>{link}</span>
        <button
          type="button"
          onClick={() => copy(link, 'Invite link')}
          className="px-3 py-1.5 rounded-lg bg-[#0b69ff] text-white font-bold shrink-0 cursor-pointer"
        >
          Copy
        </button>
      </div>
    </div>
  )
}

function TeamContent() {
  const [team, setTeam] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/records')
      .then((r) => r.json())
      .then((d) => setTeam(d.team || []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 text-center">
        <div className="bg-[#eff6ff] rounded-xl p-3">
          <div className="text-xs text-slate-500">Team Members</div>
          <div className="text-xl font-extrabold text-[#0b69ff]">{team.length}</div>
        </div>
        <div className="bg-[#ecfdf5] rounded-xl p-3">
          <div className="text-xs text-slate-500">Total Recharge</div>
          <div className="text-xl font-extrabold text-[#059669]">
            ৳{formatBDT(team.reduce((acc, m) => acc + Number(m.recharge_total || 0), 0))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-6 text-sm text-slate-500">Loading team...</div>
      ) : team.length === 0 ? (
        <div className="text-center py-6 text-sm text-slate-500 flex flex-col items-center gap-2">
          <Users className="w-8 h-8 text-slate-300" />
          No team members yet. Share your referral code!
        </div>
      ) : (
        team.map((m) => (
          <div key={m.id} className="bg-slate-50 rounded-xl p-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-[#0e1c47]">{m.name} <span className="text-xs text-[#0b69ff]">VIP{m.vip_level}</span></div>
              <div className="text-xs text-slate-500">UID {m.uid} · {m.phone}</div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-[#059669]">৳{formatBDT(m.recharge_total)}</div>
              <div className="text-[11px] text-slate-400">Recharged</div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

function GiftContent({ settings = {}, onRefresh, showToast, onClose }) {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const hintEnabled = String(settings.gift_hint_enabled ?? '0') === '1'
  const hintText = String(settings.gift_hint_text || '').trim()

  async function redeem(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/gifts/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Invalid code.', 'error')
        return
      }
      showToast(`Success! +৳${data.amount} gift reward added.`, 'success')
      await onRefresh()
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={redeem} className="space-y-3">
      {hintEnabled && hintText && (
        <div className="flex items-center gap-2 text-sm text-slate-600 bg-pink-50 p-3 rounded-xl">
          <Gift className="w-5 h-5 text-pink-500 shrink-0" />
          <span>{hintText}</span>
        </div>
      )}
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Enter gift code"
        className="w-full h-12 px-4 rounded-xl border border-slate-200 outline-none focus:border-[#0b69ff] text-sm font-bold uppercase"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full h-11 rounded-full bg-gradient-to-r from-[#0b69ff] to-[#00b4ff] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
      >
        {loading ? 'Redeeming...' : 'Redeem Gift'}
      </button>
    </form>
  )
}

function PasswordForm({ type, hasExisting, showToast, onRefresh, onClose }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const needCurrent = type === 'login' || hasExisting

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/account/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, currentPassword, newPassword }),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Update failed.', 'error')
        return
      }
      showToast(data.message || 'Password updated!', 'success')
      if (onRefresh) await onRefresh()
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {needCurrent && (
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder={`Current ${type === 'login' ? 'login' : 'withdrawal'} password`}
          className="w-full h-12 px-4 rounded-xl border border-slate-200 outline-none focus:border-[#0b69ff] text-sm"
          required
        />
      )}
      <input
        type="password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        placeholder={`New ${type === 'login' ? 'login' : 'withdrawal'} password (min 6 chars)`}
        className="w-full h-12 px-4 rounded-xl border border-slate-200 outline-none focus:border-[#0b69ff] text-sm"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full h-11 rounded-full bg-[#ef1427] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
      >
        {loading ? 'Saving...' : 'Save Password'}
      </button>
    </form>
  )
}

function LanguagePicker({ current, onRefresh, showToast, onClose }) {
  async function select(language) {
    const res = await fetch('/api/account/language', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language }),
    })
    if (res.ok) {
      showToast(`Language changed to ${language}`, 'success')
      await onRefresh()
      onClose()
    }
  }

  return (
    <div className="space-y-2.5">
      {['English', 'বাংলা', 'Português'].map((lang) => (
        <button
          key={lang}
          type="button"
          onClick={() => select(lang)}
          className={`w-full px-4 py-3.5 rounded-xl border flex items-center justify-between font-bold text-sm cursor-pointer ${
            current === lang ? 'bg-[#eff6ff] border-[#0b69ff] text-[#0b69ff]' : 'border-slate-200 text-[#0e1c47]'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Globe className="w-4 h-4" />
            {lang}
          </span>
          {current === lang && <Check className="w-4 h-4" />}
        </button>
      ))}
    </div>
  )
}

function NoticeList({ notices }) {
  return (
    <div className="space-y-3">
      {notices.map((n) => (
        <div key={n.id} className="bg-[#f3f8ff] rounded-xl p-3.5 border border-blue-100">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0b235c]">
            <Bell className="w-4 h-4 text-[#0b69ff] shrink-0" />
            {n.title}
          </div>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{n.body}</p>
          <div className="text-[11px] text-slate-400 mt-1.5">{n.created_at}</div>
        </div>
      ))}
    </div>
  )
}

function SupportContent({ user, settings = {}, showToast }) {
  const isEn = user?.language === 'English'
  const tgAdmin = String(settings.telegram_support || '').trim()
  const tgGroup = String(settings.telegram_group || '').trim()
  const wa = String(settings.whatsapp_support || '').trim()
  const note = String(settings.support_note || '').trim()

  function openLink(val, type) {
    if (!val) {
      showToast(
        isEn
          ? 'Link has not been added from the admin panel yet.'
          : 'অ্যাডমিন প্যানেল থেকে এখনো লিংক যুক্ত করা হয়নি।',
        'error'
      )
      return
    }
    const isUrl = /^https?:\/\//i.test(val)
    const isTme = /^t\.me\//i.test(val)
    if (isUrl || isTme) {
      window.open(isUrl ? val : `https://${val}`, '_blank', 'noopener,noreferrer')
      return
    }
    if (type === 'telegram' && val.startsWith('@')) {
      window.open(`https://t.me/${val.slice(1)}`, '_blank', 'noopener,noreferrer')
      return
    }
    if (type === 'whatsapp') {
      const digits = val.replace(/\D/g, '')
      if (digits.length >= 8) {
        window.open(`https://wa.me/${digits}`, '_blank', 'noopener,noreferrer')
        return
      }
    }
    navigator.clipboard?.writeText(val).catch(() => {})
    showToast(`${isEn ? 'Copied' : 'কপি হয়েছে'}: ${val}`, 'success')
  }

  return (
    <div className="space-y-3 text-center">
      <div className="w-14 h-14 mx-auto rounded-full bg-[#e8f4ff] text-[#0b69ff] flex items-center justify-center">
        <Headphones className="w-7 h-7" />
      </div>
      <div className="text-sm font-bold text-[#0e1c47]">
        {isEn ? '24/7 Live Customer Support' : '২৪/৭ লাইভ কাস্টমার সাপোর্ট'}
      </div>
      {note && <p className="text-xs text-slate-600 leading-relaxed">{note}</p>}

      <div className="space-y-2.5 pt-2">
        {/* 1. Telegram Customer Service */}
        <button
          type="button"
          onClick={() => openLink(tgAdmin, 'telegram')}
          className={`w-full h-11 px-4 rounded-xl font-bold text-[13.5px] flex items-center justify-between gap-2 cursor-pointer active:scale-[0.99] transition ${
            tgAdmin
              ? 'bg-[#0088cc] text-white shadow-sm'
              : 'bg-slate-100 text-slate-400 border border-slate-200'
          }`}
        >
          <span className="truncate">
            {isEn ? 'Telegram Customer Service' : 'টেলিগ্রাম কাস্টমার সার্ভিস'}
          </span>
          {tgAdmin && (
            <span className="text-[11px] font-semibold truncate max-w-[40%] opacity-90">
              {tgAdmin}
            </span>
          )}
        </button>

        {/* 2. Telegram Official Group */}
        <button
          type="button"
          onClick={() => openLink(tgGroup, 'telegram')}
          className={`w-full h-11 px-4 rounded-xl font-bold text-[13.5px] flex items-center justify-between gap-2 cursor-pointer active:scale-[0.99] transition ${
            tgGroup
              ? 'bg-gradient-to-r from-[#0088cc] to-[#00b4ff] text-white shadow-sm'
              : 'bg-slate-100 text-slate-400 border border-slate-200'
          }`}
        >
          <span className="truncate">
            {isEn ? 'Telegram Official Group' : 'টেলিগ্রাম অফিসিয়াল গ্রুপ'}
          </span>
          {tgGroup && (
            <span className="text-[11px] font-semibold truncate max-w-[40%] opacity-90">
              {tgGroup}
            </span>
          )}
        </button>

        {/* 3. WhatsApp Customer Service */}
        <button
          type="button"
          onClick={() => openLink(wa, 'whatsapp')}
          className={`w-full h-11 px-4 rounded-xl font-bold text-[13.5px] flex items-center justify-between gap-2 cursor-pointer active:scale-[0.99] transition ${
            wa
              ? 'bg-[#25D366] text-white shadow-sm'
              : 'bg-slate-100 text-slate-400 border border-slate-200'
          }`}
        >
          <span className="truncate">
            {isEn ? 'WhatsApp Customer Service' : 'Whatsapp কাস্টমার সার্ভিস'}
          </span>
          {wa && (
            <span className="text-[11px] font-semibold truncate max-w-[40%] opacity-90">
              {wa}
            </span>
          )}
        </button>
      </div>
    </div>
  )
}

function AboutContent() {
  return (
    <div className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
      <div className="flex items-center gap-2 text-[#0b69ff] font-bold">
        <Info className="w-5 h-5" />
        EDP Hydropower - Powering Life, Enriching Future
      </div>
      <p>
        EDP Hydropower focuses on clean renewable energy solutions including hydroelectric dams, solar power, wind turbines, and sustainable power infrastructure.
      </p>
      <p className="text-xs text-slate-500">Version 2.4.0 · Powered by Next.js &amp; MongoDB</p>
    </div>
  )
}

function InstallAppContent() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 bg-[#eef6ff] border border-[#cfe3ff] rounded-2xl p-3">
        <img src="/images/icon-192.png" alt="EDP Hydropower" className="w-12 h-12 rounded-xl shadow-sm shrink-0" />
        <div>
          <div className="text-[14px] font-extrabold text-[#0b1b3a]">EDP Hydropower</div>
          <div className="text-[11.5px] text-slate-600">Install on your phone for full-screen native app experience</div>
        </div>
      </div>

      <div className="bg-slate-50 rounded-xl p-3 space-y-1.5 text-[12.5px] text-slate-700">
        <div className="font-extrabold text-[#0055dd]">Android (Chrome):</div>
        <ol className="list-decimal list-inside space-y-1 text-[12px]">
          <li>Tap the <b>3-dots menu (⋮)</b> at the top-right of Chrome.</li>
          <li>Tap <b>&quot;Install app&quot;</b> or <b>&quot;Add to Home screen&quot;</b>.</li>
          <li>Tap <b>Install</b> — it opens full-screen like a real app!</li>
        </ol>
      </div>

      <div className="bg-slate-50 rounded-xl p-3 space-y-1.5 text-[12.5px] text-slate-700">
        <div className="font-extrabold text-[#0055dd]">iPhone / iPad (Safari):</div>
        <ol className="list-decimal list-inside space-y-1 text-[12px]">
          <li>Tap the <b>Share</b> icon at the bottom of Safari.</li>
          <li>Select <b>&quot;Add to Home Screen&quot;</b>.</li>
          <li>Tap <b>Add</b> to place the app icon on your home screen.</li>
        </ol>
      </div>
    </div>
  )
}

function FaqContent() {
  const faqs = [
    ['How do I earn daily income?', 'Go to the Work / Start power tab and tap "Start power" once every day to earn your VIP daily reward.'],
    ['What is the minimum withdrawal?', 'Minimum withdrawal is ৳200 for bKash/Nagad and 10 USDT for crypto. Withdrawal fee is 15%.'],
    ['What are the withdrawal hours?', 'Withdrawals are processed daily from 10:00 AM to 5:00 PM (17:00).'],
    ['How do I deposit?', 'Tap Recharge/Deposit, select Nagad, bKash, or USDT, choose an amount, and tap Deposit.'],
  ]
  return (
    <div className="space-y-2.5">
      {faqs.map(([q, a]) => (
        <div key={q} className="bg-slate-50 rounded-xl p-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0e1c47]">
            <HelpCircle className="w-4 h-4 text-[#8b2cf5] shrink-0" />
            {q}
          </div>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{a}</p>
        </div>
      ))}
    </div>
  )
}
