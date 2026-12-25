'use client'

import React, { useRef, useState } from 'react'
import {
  Camera,
  Copy,
  RefreshCw,
  Wallet,
  Coins,
  CreditCard,
  Settings,
  UserPlus,
  Users,
  Bookmark,
  WalletCards,
  ClipboardList,
  Gift,
  Lock,
  ShieldCheck,
  Globe,
  Download,
  Headphones,
  Bell,
  Info,
  Power,
  ChevronRight,
} from 'lucide-react'
import { SupportFloatButton } from '@/components/BrandAssets'
import { formatBDT, t } from '@/lib/i18n'

export default function AccountScreen({
  user,
  settings = {},
  onNavigate,
  onOpenModal,
  onRefresh,
  onLogout,
  showToast,
}) {
  const lang = user?.language || 'English'
  const fileRef = useRef(null)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingAvatar(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/account/avatar', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Upload failed.', 'error')
        return
      }
      showToast('Profile photo updated!')
      await onRefresh()
    } catch {
      showToast('Network error while uploading.', 'error')
    } finally {
      setUploadingAvatar(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function copyUid() {
    if (!user?.uid) return
    navigator.clipboard?.writeText(user.uid).catch(() => {})
    showToast(`UID copied: ${user.uid}`, 'success')
  }

  return (
    <div className="flex-1 flex flex-col bg-[#f2f7ff] pb-28">
      {/* Top wind turbine banner */}
      <div className="relative h-[162px] w-full overflow-hidden">
        <img
          src={settings.img_account_bg || '/images/account-bg.jpg'}
          alt="Account banner"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0477ff]/65 via-[#0789ff]/35 to-transparent" />

        <div className="absolute top-6 left-4 right-4 flex items-center gap-3.5">
          <div className="relative shrink-0">
            <div className="w-[74px] h-[74px] rounded-full overflow-hidden border-[3px] border-white shadow-lg bg-white">
              <img src={user?.avatar || '/images/avatar.jpg'} alt={user?.name} className="w-full h-full object-cover" />
            </div>
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => fileRef.current?.click()}
              className="w-7 h-7 rounded-full bg-[#0b69ff] text-white border-2 border-white shadow-md flex items-center justify-center absolute -bottom-0.5 -right-0.5 cursor-pointer active:scale-95 disabled:opacity-60"
              aria-label="Change profile photo"
              title="Change profile photo"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div className="text-white min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[20px] font-bold drop-shadow-sm truncate">{user?.name || 'Sumon'}</span>
              <span className="inline-flex items-center gap-1 bg-white/95 text-[#1f2937] text-[12px] font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                <span className="w-4 h-4 rounded-full bg-slate-300 inline-flex items-center justify-center text-[9px] text-slate-700">
                  ★
                </span>
                VIP{user?.vip_level || 0}
              </span>
            </div>

            <button
              type="button"
              onClick={copyUid}
              className="mt-1.5 inline-flex items-center gap-2 bg-[#0b69ff] hover:bg-[#0856d6] text-white text-[13px] font-semibold px-3 py-1 rounded-full shadow-sm cursor-pointer active:scale-95 transition-transform"
            >
              <span>UID {user?.uid || '1 1043890'}</span>
              <Copy className="w-3.5 h-3.5" />
            </button>

            <div className="mt-1 text-[13.5px] font-semibold drop-shadow-sm">
              Number: {user?.phone || '01783148871'}
            </div>
          </div>
        </div>
      </div>

      {/* Main overlapping balance & quick actions card */}
      <div className="px-3 -mt-6 relative z-10">
        <div className="bg-white rounded-[22px] p-4 shadow-soft border border-blue-50">
          <div className="grid grid-cols-2 divide-x divide-slate-200 pb-4 border-b border-slate-100">
            <div className="pr-3">
              <div className="text-[13px] font-medium text-[#1b2b55]">{t(lang, 'totalBalance')}</div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[20px] font-extrabold text-[#0b235c]">
                  ৳{formatBDT(user?.balance)}
                </span>
                <button
                  type="button"
                  onClick={onRefresh}
                  className="text-slate-400 hover:text-[#0b69ff] active:rotate-180 transition-transform cursor-pointer"
                  aria-label="Refresh balance"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="pl-4">
              <div className="text-[13px] font-medium text-[#1b2b55]">{t(lang, 'todayIncome')}</div>
              <div className="text-[20px] font-extrabold text-[#0b235c] mt-1">
                ৳{formatBDT(user?.today_income)}
              </div>
            </div>
          </div>

          {/* 4 colorful icons */}
          <div className="grid grid-cols-4 gap-2 pt-3.5 text-center">
            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#ffe8ef] flex items-center justify-center text-[#f43f5e]">
                <Wallet className="w-6 h-6" fill="#fb7185" stroke="#e11d48" />
              </div>
              <span className="text-[12.5px] font-semibold text-[#0e1c47]">{t(lang, 'wallet')}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('deposit')}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#fff3d6] flex items-center justify-center text-[#f59e0b]">
                <Coins className="w-6 h-6" fill="#fbbf24" stroke="#d97706" />
              </div>
              <span className="text-[12.5px] font-semibold text-[#0e1c47]">{t(lang, 'deposit')}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('withdraw')}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#e3f2ff] flex items-center justify-center text-[#0b69ff]">
                <CreditCard className="w-6 h-6" fill="#60a5fa" stroke="#1d4ed8" />
              </div>
              <span className="text-[12.5px] font-semibold text-[#0e1c47]">{t(lang, 'withdraw')}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('equipment')}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#e6eeff] flex items-center justify-center text-[#1d4ed8]">
                <Settings className="w-6 h-6" strokeWidth={2.2} />
              </div>
              <span className="text-[12.5px] font-semibold text-[#0e1c47]">{t(lang, 'machine')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2x2 grid cards */}
      <div className="px-3 mt-3 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onOpenModal('invite')}
          className="bg-white rounded-2xl px-3.5 py-3 shadow-card border border-blue-50 flex items-center gap-2.5 active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#e8f4ff] flex items-center justify-center text-[#0b69ff] shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>
          <span className="text-[13.5px] font-bold text-[#0e2660] truncate">{t(lang, 'inviteFriend')}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenModal('team')}
          className="bg-white rounded-2xl px-3.5 py-3 shadow-card border border-blue-50 flex items-center gap-2.5 active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#e6fff5] flex items-center justify-center text-[#10b981] shrink-0">
            <Users className="w-5 h-5" fill="#10b981" />
          </div>
          <span className="text-[13.5px] font-bold text-[#0e2660] truncate">{t(lang, 'myTeam')}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('deposit-history')}
          className="bg-white rounded-2xl px-3.5 py-3 shadow-card border border-blue-50 flex items-center gap-2.5 active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#ffe8ee] flex items-center justify-center text-[#e11d48] shrink-0">
            <Bookmark className="w-5 h-5" fill="#e11d48" />
          </div>
          <span className="text-[13.5px] font-bold text-[#0e2660] truncate">{t(lang, 'depositHistory')}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('withdraw-history')}
          className="bg-white rounded-2xl px-3.5 py-3 shadow-card border border-blue-50 flex items-center gap-2.5 active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#fff4de] flex items-center justify-center text-[#f59e0b] shrink-0">
            <WalletCards className="w-5 h-5" />
          </div>
          <span className="text-[13.5px] font-bold text-[#0e2660] truncate">{t(lang, 'withdrawHistory')}</span>
        </button>
      </div>

      {/* Menu list card */}
      <div className="px-3 mt-3 space-y-2">
        <MenuRow
          icon={ClipboardList}
          iconColor="#e11d48"
          iconBg="#ffe8ef"
          label={t(lang, 'record')}
          onClick={() => onNavigate('record')}
        />
        <MenuRow
          icon={Gift}
          iconColor="#ec4899"
          iconBg="#fce7f3"
          label={t(lang, 'gifts')}
          onClick={() => onOpenModal('gifts')}
        />
        <MenuRow
          icon={Lock}
          iconColor="#ef1b2d"
          iconBg="#fee2e2"
          label={t(lang, 'changeLoginPwd')}
          onClick={() => onOpenModal('login-password')}
        />
        <MenuRow
          icon={ShieldCheck}
          iconColor="#f41b2c"
          iconBg="#fee2e2"
          label={t(lang, 'setWithdrawPwd')}
          onClick={() => onOpenModal('withdraw-password')}
        />
        <MenuRow
          icon={Globe}
          iconColor="#0b69ff"
          iconBg="#e6f0ff"
          label={t(lang, 'language')}
          value={lang}
          onClick={() => onOpenModal('language')}
        />
        <MenuRow
          icon={Download}
          iconColor="#0b69ff"
          iconBg="#e6f0ff"
          label={t(lang, 'downloadApp')}
          onClick={() => showToast('App download link ready! Add to Home Screen for instant app experience.', 'success')}
        />
      </div>

      {/* 3-col service card */}
      <div className="px-3 mt-3">
        <div className="bg-white rounded-2xl shadow-card border border-blue-50 py-3.5 px-2 grid grid-cols-3 divide-x divide-slate-200 text-center">
          <button
            type="button"
            onClick={() => onOpenModal('support')}
            className="flex flex-col items-center gap-1.5 px-1 cursor-pointer active:scale-95 transition-transform"
          >
            <Headphones className="w-7 h-7 text-[#0b69ff]" strokeWidth={2.2} />
            <span className="text-[12px] font-bold text-[#0e2660] leading-tight">
              {t(lang, 'customerService')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('notice')}
            className="flex flex-col items-center gap-1.5 px-1 cursor-pointer active:scale-95 transition-transform relative"
          >
            <div className="relative">
              <Bell className="w-7 h-7 text-[#0b69ff]" fill="#0b69ff" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#ef1b2d] border-2 border-white absolute -top-0.5 -right-0.5" />
            </div>
            <span className="text-[12px] font-bold text-[#0e2660] leading-tight">
              {t(lang, 'notice')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('about')}
            className="flex flex-col items-center gap-1.5 px-1 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-7 h-7 rounded-full bg-[#0b69ff] text-white flex items-center justify-center">
              <Info className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <span className="text-[12px] font-bold text-[#0e2660] leading-tight">
              {t(lang, 'aboutUs')}
            </span>
          </button>
        </div>
      </div>

      {/* Log out pill */}
      <div className="px-3 mt-4">
        <button
          type="button"
          onClick={onLogout}
          className="w-full h-[46px] rounded-full border-[1.5px] border-[#e11d2f] bg-white text-[#d91426] font-bold text-[16px] flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
        >
          <Power className="w-5 h-5" strokeWidth={2.5} />
          {t(lang, 'logout')}
        </button>
      </div>

      <SupportFloatButton onClick={() => onOpenModal('support')} />
    </div>
  )
}

function MenuRow({ icon: Icon, iconColor, iconBg, label, value, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full bg-white rounded-2xl px-4 py-3 shadow-card border border-blue-50 flex items-center gap-3 active:scale-[0.99] transition-transform cursor-pointer"
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
        style={{ backgroundColor: iconBg, color: iconColor }}
      >
        <Icon className="w-5 h-5" strokeWidth={2.2} />
      </div>
      <span className="text-[14.5px] font-bold text-[#0e2660] flex-1 text-left">{label}</span>
      {value && <span className="text-[13.5px] font-medium text-[#31415e] mr-1">{value}</span>}
      <ChevronRight className="w-5 h-5 text-[#0b69ff]" strokeWidth={2.6} />
    </button>
  )
}
