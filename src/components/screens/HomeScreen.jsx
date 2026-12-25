'use client'

import React from 'react'
import {
  Wallet,
  Smartphone,
  BadgeDollarSign,
  Landmark,
  Share2,
  HelpCircle,
  ChevronRight,
  Leaf,
  Recycle,
  Zap,
  Globe,
  Wind,
  SunMedium,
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
    title: 'Clean Energy',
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
  const lang = user?.language || 'English'
  const heroImg = settings.img_home_hero || '/images/hero-edp-auth.jpg'
  const catImages = {
    solar: settings.img_cat_solar || '/images/cat-solar.jpg',
    wind: settings.img_cat_wind || '/images/cat-wind.jpg',
    clean: settings.img_cat_clean || '/images/cat-clean.jpg',
    green: settings.img_cat_green || '/images/cat-green.jpg',
    renewable: settings.img_cat_renewable || '/images/cat-renewable.jpg',
    sustainable: settings.img_cat_sustainable || '/images/cat-sustainable.jpg',
  }

  return (
    <div className="flex-1 pb-28">
      {/* Hero Banner */}
      <div className="relative h-[222px] w-full overflow-hidden">
        <img
          src={heroImg}
          alt="EDP Hydropower"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#042f92]/30 via-transparent to-[#f3f7ff]/85" />

        {/* Logo + EDP Hydropower brand */}
        <div className="absolute top-6 left-4 right-4 flex items-center gap-3">
          <BrandLogo size={68} />
          <div className="h-11 w-[2px] bg-white/85 rounded-full" />
          <div className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)] min-w-0">
            <div className="text-[22px] font-extrabold leading-tight tracking-tight">EDP Hydropower</div>
            <div className="text-[12px] font-semibold mt-0.5 italic tracking-tight">
              Powering Life, Enriching Future
            </div>
          </div>
        </div>
      </div>

      {/* Floating Blue Balance Card */}
      <div className="px-3 -mt-12 relative z-10">
        <div className="gradient-blue-card rounded-[22px] px-2 py-4 shadow-[0_10px_28px_rgba(0,104,255,0.28)] border border-white/30">
          <div className="grid grid-cols-3 divide-x divide-white/25 text-white text-center">
            <div className="flex flex-col items-center px-1">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center mb-1.5">
                <Wallet className="w-5 h-5 text-white" strokeWidth={2.2} />
              </div>
              <div className="text-[18px] font-extrabold leading-tight tracking-tight">
                ৳ {formatBDT(user?.balance)}
              </div>
              <div className="text-[12px] text-white/90 font-medium mt-0.5">{t(lang, 'balance')}</div>
            </div>

            <div className="flex flex-col items-center px-1">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center mb-1.5">
                <Smartphone className="w-5 h-5 text-white" strokeWidth={2.2} />
              </div>
              <div className="text-[18px] font-extrabold leading-tight tracking-tight">
                ৳ {formatBDT(user?.recharge_total)}
              </div>
              <div className="text-[12px] text-white/90 font-medium mt-0.5">{t(lang, 'recharge')}</div>
            </div>

            <div className="flex flex-col items-center px-1">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center mb-1.5">
                <BadgeDollarSign className="w-5 h-5 text-white" strokeWidth={2.2} />
              </div>
              <div className="text-[18px] font-extrabold leading-tight tracking-tight">
                ৳ {formatBDT(user?.total_income)}
              </div>
              <div className="text-[12px] text-white/90 font-medium mt-0.5">{t(lang, 'totalIncome')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Quick Action Cards */}
      <div className="px-3 mt-4 grid grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('deposit')}
          className="bg-white rounded-2xl py-3 px-1 shadow-card flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer border border-blue-50"
        >
          <div className="w-11 h-11 rounded-full bg-[#e9fbf0] flex items-center justify-center text-[#00a650]">
            <BadgeDollarSign className="w-7 h-7" strokeWidth={2.2} />
          </div>
          <span className="text-[12.5px] font-bold text-[#0e1c47]">{t(lang, 'recharge')}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('withdraw')}
          className="bg-white rounded-2xl py-3 px-1 shadow-card flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer border border-blue-50"
        >
          <div className="w-11 h-11 rounded-full bg-[#ebf3ff] flex items-center justify-center text-[#0959d9]">
            <Landmark className="w-6 h-6" strokeWidth={2.2} />
          </div>
          <span className="text-[12.5px] font-bold text-[#0e1c47]">{t(lang, 'withdraw')}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenModal('invite')}
          className="bg-white rounded-2xl py-3 px-1 shadow-card flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer border border-blue-50"
        >
          <div className="w-11 h-11 rounded-full bg-[#fff3e8] flex items-center justify-center text-[#ff7a00]">
            <Share2 className="w-6 h-6" strokeWidth={2.4} />
          </div>
          <span className="text-[12.5px] font-bold text-[#0e1c47]">{t(lang, 'share')}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenModal('faq')}
          className="bg-white rounded-2xl py-3 px-1 shadow-card flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer border border-blue-50"
        >
          <div className="w-11 h-11 rounded-full bg-[#f3ebff] flex items-center justify-center text-[#8b2cf5]">
            <HelpCircle className="w-7 h-7" strokeWidth={2.2} />
          </div>
          <span className="text-[12.5px] font-bold text-[#0e1c47]">{t(lang, 'faq')}</span>
        </button>
      </div>

      {/* 2x3 Energy Category Grid */}
      <div className="px-3 mt-4 grid grid-cols-2 gap-3">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onNavigate(cat.target)}
              className="bg-white rounded-2xl overflow-hidden shadow-card border border-blue-50 text-left active:scale-[0.98] transition-transform cursor-pointer group"
            >
              <div className="h-[88px] w-full overflow-hidden">
                <img
                  src={catImages[cat.id] || cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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
                  {cat.title}
                </span>
                <div
                  className="w-[18px] h-[18px] rounded-full flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: cat.color }}
                >
                  <ChevronRight className="w-3 h-3" strokeWidth={3} />
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
