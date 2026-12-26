'use client'

import React from 'react'
import {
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
import { BrandLogo, RobotMachineIcon } from '@/components/BrandAssets'
import { formatBDT, t } from '@/lib/i18n'

export default function AccountScreen({
  user,
  settings = {},
  onNavigate,
  onOpenModal,
  onInstallApp,
  onRefresh,
  onLogout,
  showToast,
}) {
  const lang = user?.language || 'বাংলা'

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
          <BrandLogo size={74} className="p-[2px] shadow-lg" />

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
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center">
                <svg viewBox="0 0 40 40" className="w-9 h-9" aria-hidden="true">
                  {/* Back flap */}
                  <rect x="6" y="7" width="22" height="10" rx="5" fill="#ff5a6b" />
                  {/* Wallet body */}
                  <rect x="6" y="12" width="26" height="21" rx="6" fill="#ffc2cb" />
                  {/* Inner horizontal slot line */}
                  <rect x="12" y="19" width="10" height="2.4" rx="1.2" fill="#ff5a6b" />
                  {/* Right clasp pill */}
                  <rect x="27" y="20" width="7" height="6" rx="3" fill="#ff5a6b" />
                </svg>
              </div>
              <span className="text-[12.5px] font-semibold text-[#0e1c47]">{t(lang, 'wallet')}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('deposit')}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center">
                <svg viewBox="0 0 40 40" className="w-9 h-9" aria-hidden="true">
                  {/* Orange tilted bill/card peeking out */}
                  <rect x="13" y="7" width="16" height="16" rx="3.5" transform="rotate(20 21 15)" fill="#ff8400" />
                  <rect x="12" y="9" width="10" height="12" rx="2.5" transform="rotate(-8 17 15)" fill="#ffa033" />
                  {/* Soft peach pouch */}
                  <path
                    d="M7 17 C7 14.5 9.2 13 11.5 14.2 L16.2 16.5 C18.6 17.6 21.4 17.6 23.8 16.5 L28.5 14.2 C30.8 13 33 14.5 33 17 L33 25 C33 29.8 29.2 33.5 24.5 33.5 L15.5 33.5 C10.8 33.5 7 29.8 7 25 Z"
                    fill="#ffd3a3"
                  />
                </svg>
              </div>
              <span className="text-[12.5px] font-semibold text-[#0e1c47]">{t(lang, 'deposit')}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('withdraw')}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center">
                <svg viewBox="0 0 40 40" className="w-9 h-9" aria-hidden="true">
                  {/* Soft sky-blue card base */}
                  <rect x="6" y="9" width="28" height="22" rx="6" fill="#bad8ff" />
                  {/* Solid blue top strip */}
                  <path d="M6 15 C6 11.686 8.686 9 12 9 L28 9 C31.314 9 34 11.686 34 15 L34 16.5 L6 16.5 Z" fill="#5b9dff" />
                  {/* Bottom-left card number dashes */}
                  <rect x="11" y="24.5" width="4.5" height="2.4" rx="1.2" fill="#4b90f8" />
                  <rect x="17.5" y="24.5" width="7" height="2.4" rx="1.2" fill="#4b90f8" />
                </svg>
              </div>
              <span className="text-[12.5px] font-semibold text-[#0e1c47]">{t(lang, 'withdraw')}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('equipment')}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#e6eeff] flex items-center justify-center text-[#1d4ed8]">
                <RobotMachineIcon className="w-6 h-6" color="#1d4ed8" />
              </div>
              <span className="text-[12.5px] font-semibold text-[#0e1c47]">{t(lang, 'machine')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2x2 grid cards */}
      <div className="px-3 mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onOpenModal('invite')}
          className="bg-white rounded-2xl px-2.5 py-3 shadow-card border border-blue-50 flex items-center gap-2 active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-[#e8f4ff] flex items-center justify-center text-[#0b69ff] shrink-0">
            <UserPlus className="w-4.5 h-4.5" />
          </div>
          <span className="text-[12px] font-bold text-[#0e2660] leading-tight text-left">
            {t(lang, 'inviteFriend')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('team')}
          className="bg-white rounded-2xl px-2.5 py-3 shadow-card border border-blue-50 flex items-center gap-2 active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-[#e6fff5] flex items-center justify-center text-[#10b981] shrink-0">
            <Users className="w-4.5 h-4.5" fill="#10b981" />
          </div>
          <span className="text-[12px] font-bold text-[#0e2660] leading-tight text-left">
            {t(lang, 'myTeam')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('deposit-history')}
          className="bg-white rounded-2xl px-2.5 py-3 shadow-card border border-blue-50 flex items-center gap-2 active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-[#ffe8ee] flex items-center justify-center text-[#e11d48] shrink-0">
            <Bookmark className="w-4.5 h-4.5" fill="#e11d48" />
          </div>
          <span className="text-[12px] font-bold text-[#0e2660] leading-tight text-left">
            {t(lang, 'depositHistory')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('withdraw-history')}
          className="bg-white rounded-2xl px-2.5 py-3 shadow-card border border-blue-50 flex items-center gap-2 active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-[#fff4de] flex items-center justify-center text-[#f59e0b] shrink-0">
            <WalletCards className="w-4.5 h-4.5" />
          </div>
          <span className="text-[12px] font-bold text-[#0e2660] leading-tight text-left">
            {t(lang, 'withdrawHistory')}
          </span>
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
          onClick={() => (onInstallApp ? onInstallApp() : onOpenModal('install'))}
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
            onClick={() => onNavigate('about')}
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
