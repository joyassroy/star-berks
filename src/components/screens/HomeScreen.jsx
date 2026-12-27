'use client'

import React, { useState } from 'react'
import {
  User,
  Eye,
  EyeOff,
  Wallet,
  ArrowUp,
  Share2,
  HelpCircle,
  ChevronRight,
  TrendingUp,
  SunMedium,
  Wind,
  Leaf,
  Recycle,
  Zap,
  Globe,
  Megaphone,
} from 'lucide-react'
import { BrandLogo } from '@/components/BrandAssets'
import { formatBDT, t } from '@/lib/i18n'

const CATEGORIES = [
  {
    id: 'solar',
    title: 'Solar Energy',
    image: '/images/cat-solar.jpg',
    icon: SunMedium,
    color: '#0b69ff',
    bg: '#e8f2ff',
    target: 'equipment',
  },
  {
    id: 'wind',
    title: 'Wind Power',
    image: '/images/cat-wind.jpg',
    icon: Wind,
    color: '#10b948',
    bg: '#e9faef',
    target: 'equipment',
  },
  {
    id: 'clean',
    title: 'Green Energy',
    image: '/images/cat-clean.jpg',
    icon: Leaf,
    color: '#16a34a',
    bg: '#ecfdf3',
    target: 'power',
  },
  {
    id: 'green',
    title: 'Green Future',
    image: '/images/cat-green.jpg',
    icon: Recycle,
    color: '#16a34a',
    bg: '#ecfdf3',
    target: 'power',
  },
  {
    id: 'renewable',
    title: 'Renewable Energy',
    image: '/images/cat-renewable.jpg',
    icon: Zap,
    color: '#16a34a',
    bg: '#ecfdf3',
    target: 'equipment',
  },
  {
    id: 'sustainable',
    title: 'Sustainable World',
    image: '/images/cat-sustainable.jpg',
    icon: Globe,
    color: '#16a34a',
    bg: '#ecfdf3',
    target: 'equipment',
  },
]

export default function HomeScreen({ user, settings = {}, onNavigate, onOpenModal }) {
  const lang = user?.language || 'বাংলা'
  const [hideBalance, setHideBalance] = useState(false)
  const heroImg = settings.img_home_hero || '/images/hero-edp-dark.jpg'

  const catImages = {
    solar: settings.img_cat_solar || '/images/cat-solar.jpg',
    wind: settings.img_cat_wind || '/images/cat-wind.jpg',
    clean: settings.img_cat_clean || '/images/cat-clean.jpg',
    green: settings.img_cat_green || '/images/cat-green.jpg',
    renewable: settings.img_cat_renewable || '/images/cat-renewable.jpg',
    sustainable: settings.img_cat_sustainable || '/images/cat-sustainable.jpg',
  }

  return (
    <div className="flex-1 bg-[#f0f5ff] pb-28">
      {/* Dark Navy Hydroelectric Hero Section */}
      <div className="relative bg-[#031538] text-white overflow-hidden pb-14">
        {/* Right-blended hydroelectric dam image */}
        <img
          src={heroImg}
          alt="EDP Hydropower Dam"
          className="absolute inset-y-0 right-0 w-[68%] h-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#021233] via-[#031845]/92 to-[#042158]/20" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#021233]/70 via-transparent to-[#021233]/90" />

        <div className="relative z-10 px-4 pt-4">
          {/* Top Brand Bar */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandLogo size={44} className="p-[2px]" />
              <div className="min-w-0">
                <div className="text-[19px] font-extrabold leading-none tracking-tight">
                  EdpHydropower
                </div>
                <div className="text-[10.5px] font-medium text-sky-100/90 mt-1">
                  Powering Life, Enriching Future
                </div>
              </div>
            </div>

            <div
              className="w-10 h-10 rounded-full border-2 border-white/85 bg-[#0b2a66]/80 flex items-center justify-center shrink-0 select-none"
              aria-hidden="true"
            >
              <User className="w-5 h-5 text-white" fill="white" />
            </div>
          </div>

          {/* Hero Headline & Description */}
          <div className="mt-5 max-w-[78%]">
            <h1 className="text-[22px] font-extrabold leading-[1.2] tracking-tight">
              {lang === 'English' ? (
                <>
                  Invest in <span className="text-[#22e56b]">Renewable</span>
                  <br />
                  <span className="text-[#22e56b]">Energy</span> and Earn Profit
                </>
              ) : (
                <>
                  <span className="text-[#22e56b]">নবায়নযোগ্য শক্তিতে</span>
                  <br />
                  বিনিয়োগ করুন ও আয় করুন
                </>
              )}
            </h1>
            <p className="text-[11.5px] text-slate-200/90 leading-relaxed mt-2.5 max-w-[230px]">
              {lang === 'English'
                ? 'EdpHydropower is a reliable platform to invest in hydropower and get consistent returns.'
                : 'EdpHydropower হলো জলবিদ্যুতে বিনিয়োগ করে নিয়মিত আয় করার একটি বিশ্বস্ত প্ল্যাটফর্ম।'}
            </p>
          </div>

          {/* Get Started Now -> navigates directly to Work (power) page */}
          <div className="mt-4 flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={() => onNavigate('power')}
              className="h-[36px] px-5 rounded-full bg-gradient-to-r from-[#0070ff] to-[#00d4ff] text-white font-bold text-[13px] flex items-center gap-1.5 shadow-[0_6px_18px_rgba(0,180,255,0.4)] active:scale-95 transition-transform cursor-pointer"
            >
              {t(lang, 'getStartedNow')}
              <ChevronRight className="w-4 h-4" strokeWidth={2.8} />
            </button>

            {/* 4 slider indicator dots */}
            <div className="flex items-center gap-1.5 pl-0.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00d4ff]" />
              <span className="w-2 h-2 rounded-full bg-white/40" />
              <span className="w-2 h-2 rounded-full bg-white/40" />
              <span className="w-2 h-2 rounded-full bg-white/40" />
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping Deep-Blue Balance & Today's Income Card */}
      <div className="px-3 -mt-10 relative z-20">
        <div className="rounded-[20px] bg-gradient-to-r from-[#0436a6] via-[#032c8c] to-[#021e63] p-4 text-white shadow-[0_12px_28px_rgba(2,30,99,0.35)] border border-sky-400/25 relative overflow-hidden">
          {/* Translucent lightning bolt watermark */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.09] pointer-events-none">
            <Zap className="w-28 h-28 text-sky-300" fill="currentColor" />
          </div>

          <div className="grid grid-cols-[1.2fr_1fr] gap-3 relative z-10 items-stretch">
            {/* Left: Total Balance & Wallet Balance */}
            <div className="flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[12px] font-medium text-sky-100/90">
                  <span>{t(lang, 'totalBalance')}</span>
                  <button
                    type="button"
                    onClick={() => setHideBalance((v) => !v)}
                    className="text-sky-200 hover:text-white cursor-pointer"
                    aria-label="Toggle balance visibility"
                  >
                    {hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="text-[22px] font-extrabold tracking-tight leading-tight mt-1">
                  {hideBalance ? '৳ ••••••' : `৳ ${formatBDT(user?.balance)}`}
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-white/10">
                <div className="text-[11px] text-sky-100/80 font-medium">{t(lang, 'walletBalance')}</div>
                <div className="text-[13.5px] font-extrabold mt-0.5">
                  {hideBalance ? '৳••••••' : `৳${formatBDT(user?.balance)}`}
                </div>
              </div>
            </div>

            {/* Right: Today's Income + Rising Green Area Sparkline */}
            <div className="flex flex-col justify-between">
              <div className="flex items-start justify-between gap-1">
                <div>
                  <div className="text-[11.5px] font-medium text-sky-100/90 whitespace-nowrap">
                    {t(lang, 'todayIncome')}
                  </div>
                  <div className="text-[16px] font-extrabold text-[#22e56b] mt-0.5">
                    {hideBalance ? '+৳•••' : `+৳${formatBDT(user?.today_income)}`}
                  </div>
                </div>
                <div className="w-6 h-6 rounded-full bg-[#22e56b] text-[#02245f] flex items-center justify-center shrink-0 mt-0.5">
                  <TrendingUp className="w-3.5 h-3.5" strokeWidth={2.8} />
                </div>
              </div>

              <svg viewBox="0 0 120 38" className="w-full h-9 mt-2 overflow-visible">
                <defs>
                  <linearGradient id="incomeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22e56b" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#22e56b" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 34 C14 33, 22 25, 36 27 C48 28, 56 17, 68 20 C82 23, 94 11, 108 13 C114 14, 117 7, 120 5 L120 38 L0 38 Z"
                  fill="url(#incomeAreaGrad)"
                />
                <path
                  d="M0 34 C14 33, 22 25, 36 27 C48 28, 56 17, 68 20 C82 23, 94 11, 108 13 C114 14, 117 7, 120 5"
                  fill="none"
                  stroke="#22e56b"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Unified 4-Column Quick Action Strip */}
      <div className="px-3 mt-3">
        <div className="bg-white rounded-2xl py-3 px-1 shadow-card border border-blue-50 grid grid-cols-4 divide-x divide-slate-200/80">
          <button
            type="button"
            onClick={() => onNavigate('deposit')}
            className="flex flex-col items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 rounded-xl bg-[#0066ff] text-white flex items-center justify-center shadow-sm">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-[12px] font-bold text-[#0e1c47]">{t(lang, 'recharge')}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('withdraw')}
            className="flex flex-col items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 rounded-xl bg-[#0066ff] text-white flex items-center justify-center shadow-sm">
              <ArrowUp className="w-5 h-5" strokeWidth={2.8} />
            </div>
            <span className="text-[12px] font-bold text-[#0e1c47]">{t(lang, 'withdraw')}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('invite')}
            className="flex flex-col items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 rounded-xl bg-[#e9fbf0] text-[#00b050] flex items-center justify-center">
              <Share2 className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <span className="text-[12px] font-bold text-[#0e1c47]">{t(lang, 'share')}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('faq')}
            className="flex flex-col items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 rounded-full bg-[#0070ff] text-white flex items-center justify-center shadow-sm">
              <HelpCircle className="w-5 h-5" strokeWidth={2.4} />
            </div>
            <span className="text-[12px] font-bold text-[#0e1c47]">{t(lang, 'faq')}</span>
          </button>
        </div>
      </div>

      {/* Announcement Banner (demo megaphone icon, static title + right-to-left scrolling subtitle, controlled from Admin Panel) */}
      {String(settings.home_banner_enabled ?? '1') === '1' && (
        <div className="px-3 mt-3">
          <div
            className="w-full bg-[#eaf2ff] border border-[#d6e6ff] rounded-2xl px-3 py-2.5 shadow-sm flex items-center gap-3 overflow-hidden select-none"
            aria-live="off"
          >
            <div
              className="w-11 h-11 rounded-xl bg-[#dcebff] flex items-center justify-center shrink-0 pointer-events-none"
              aria-hidden="true"
            >
              <Megaphone className="w-6 h-6 text-[#0055ff] -rotate-12" fill="#0066ff" strokeWidth={1.8} />
            </div>
            <div className="flex-1 min-w-0 overflow-hidden">
              <div className="text-[15px] font-extrabold text-[#0055dd] leading-tight truncate">
                {String(settings.home_banner_title || '').trim() || 'EdpHydropower'}
              </div>
              <div className="overflow-hidden w-full mt-0.5">
                <div className="text-[12px] font-semibold text-[#0f172a] leading-tight animate-edp-marquee">
                  {String(settings.home_banner_text || '').trim() || t(lang, 'welcomeMarquee')}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dark Tech Join Us Banner Card */}
      <div className="px-3 mt-3">
        <button
          type="button"
          onClick={() => onNavigate('equipment')}
          className="w-full rounded-2xl bg-gradient-to-r from-[#021233] via-[#031d52] to-[#021338] p-4 text-left text-white relative overflow-hidden shadow-[0_8px_22px_rgba(2,18,51,0.3)] border border-sky-400/25 active:scale-[0.99] transition-transform cursor-pointer flex items-center justify-between gap-2"
        >
          {/* Decorative circuit glow */}
          <div className="absolute -right-4 -top-6 w-36 h-36 rounded-full bg-[#00b4ff]/20 blur-2xl pointer-events-none" />

          <div className="relative z-10 max-w-[58%]">
            <div className="text-[15px] font-extrabold leading-[1.2] tracking-wide uppercase">
              {t(lang, 'joinUsTitle')}
            </div>
            <div className="text-[11px] text-sky-100/85 mt-1.5 leading-snug">
              {t(lang, 'joinUsSub')}
            </div>
          </div>

          {/* Glowing EDP water-drop circle + neon bar chart */}
          <div className="relative z-10 flex items-end gap-1.5 shrink-0">
            <div className="w-16 h-16 rounded-full border-2 border-[#00d4ff]/80 bg-[#04235e]/80 shadow-[0_0_20px_rgba(0,212,255,0.45)] flex flex-col items-center justify-center">
              <span className="text-[9px] font-extrabold tracking-widest text-sky-200 leading-none mb-0.5">
                EDP
              </span>
              <BrandLogo size={32} className="p-[1px] shadow-none" />
            </div>
            <div className="flex items-end gap-1 h-12 pb-1">
              <span className="w-2.5 h-5 rounded-t bg-gradient-to-t from-[#0055ff] to-[#00d4ff]" />
              <span className="w-2.5 h-8 rounded-t bg-gradient-to-t from-[#0055ff] to-[#00d4ff]" />
              <span className="w-2.5 h-11 rounded-t bg-gradient-to-t from-[#0066ff] to-[#3be8ff]" />
            </div>
          </div>
        </button>
      </div>

      {/* Directly Below: 2x3 Energy Category Cards (controlled by Admin Show/Hide) */}
      {String(settings.show_home_categories ?? '1') !== '0' && (
        <div className="px-3 mt-3.5 grid grid-cols-2 gap-3">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon
            return (
              <div
                key={cat.id}
                className="bg-white rounded-2xl overflow-hidden shadow-card border border-blue-50 text-left select-none"
              >
                <div className="h-[88px] w-full overflow-hidden">
                  <img
                    src={catImages[cat.id] || cat.image}
                    alt={cat.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-2 py-2.5 flex items-center gap-1.5 bg-white">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: cat.bg, color: cat.color }}
                  >
                    <Icon className="w-3.5 h-3.5" strokeWidth={2.4} />
                  </div>
                  <span className="text-[11px] font-bold text-[#0e1c47] flex-1 leading-tight tracking-tight whitespace-nowrap">
                    {lang === 'English'
                      ? cat.title
                      : cat.id === 'solar'
                      ? 'সৌর শক্তি'
                      : cat.id === 'wind'
                      ? 'বায়ু বিদ্যুৎ'
                      : cat.id === 'clean'
                      ? 'সবুজ শক্তি'
                      : cat.id === 'green'
                      ? 'সবুজ ভবিষ্যৎ'
                      : cat.id === 'renewable'
                      ? 'নবায়নযোগ্য'
                      : 'টেকসই বিশ্ব'}
                  </span>
                  <div
                    className="w-[18px] h-[18px] rounded-full flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: cat.color }}
                  >
                    <ChevronRight className="w-3 h-3" strokeWidth={3} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
