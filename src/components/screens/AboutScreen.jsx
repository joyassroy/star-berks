'use client'

import React from 'react'
import { ChevronLeft, ShieldCheck, Zap, Droplets, Wind, SunMedium, Globe } from 'lucide-react'
import { BrandLogo } from '@/components/BrandAssets'
import { t } from '@/lib/i18n'

export default function AboutScreen({ lang = 'English', settings = {}, onBack }) {
  const heroImg = settings.img_home_hero || '/images/hero-edp-dark.jpg'

  return (
    <div className="flex-1 flex flex-col bg-[#f2f6ff] pb-28">
      {/* Blue Header */}
      <div className="bg-gradient-to-r from-[#02247a] via-[#0645c8] to-[#0074ff] h-14 px-3 flex items-center justify-between text-white sticky top-0 z-20 shadow-md">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center rounded-full active:bg-white/20 cursor-pointer"
          aria-label="Back"
        >
          <ChevronLeft className="w-7 h-7" strokeWidth={2.5} />
        </button>
        <h1 className="text-[20px] font-extrabold tracking-tight">{t(lang, 'aboutUs')}</h1>
        <div className="w-9" />
      </div>

      {/* Hero Card */}
      <div className="p-3.5 space-y-3.5">
        <div className="relative rounded-2xl overflow-hidden shadow-card h-[170px] bg-[#031538]">
          <img src={heroImg} alt="EDP Hydropower" className="w-full h-full object-cover opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#021233] via-[#021233]/55 to-transparent flex flex-col items-center justify-center text-white text-center px-4">
            <BrandLogo size={62} className="p-[2px] mb-2" />
            <h2 className="text-[20px] font-extrabold tracking-tight">EDP Hydropower</h2>
            <p className="text-[12px] text-sky-200 font-medium mt-0.5">
              Powering Life, Enriching Future
            </p>
          </div>
        </div>

        {/* Overview Card */}
        <div className="bg-white rounded-2xl p-4 shadow-card border border-blue-50 space-y-2.5">
          <div className="flex items-center gap-2 text-[#0055dd] font-extrabold text-[15px]">
            <Globe className="w-5 h-5" />
            <span>Who We Are</span>
          </div>
          <p className="text-[13px] text-slate-600 leading-relaxed">
            <b>EDP Hydropower</b> is a modern clean-energy platform focused on sustainable hydroelectric dams, solar power arrays, wind turbines, and renewable infrastructure. Our mission is to connect everyday participants with reliable green energy opportunities and consistent daily returns.
          </p>
        </div>

        {/* 4 Core Energy Pillars */}
        <div className="grid grid-cols-2 gap-2.5">
          <Pillar icon={Droplets} title="Hydropower" desc="Clean river-driven turbine power" color="#0b69ff" bg="#eaf2ff" />
          <Pillar icon={SunMedium} title="Solar Energy" desc="High-efficiency solar arrays" color="#f59e0b" bg="#fff6e5" />
          <Pillar icon={Wind} title="Wind Power" desc="Zero-emission wind turbines" color="#10b981" bg="#e9fbf0" />
          <Pillar icon={Zap} title="Daily Rewards" desc="Transparent earning system" color="#7c3aed" bg="#f3eeff" />
        </div>

        {/* Commitment Card */}
        <div className="bg-white rounded-2xl p-4 shadow-card border border-blue-50 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#e9fbf0] text-[#059669] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[14px] font-extrabold text-[#0b1b3a]">Security &amp; Transparency</div>
            <p className="text-[12.5px] text-slate-600 leading-relaxed mt-0.5">
              All deposits, withdrawals, team commissions, and account records are tracked securely in our cloud database with 24/7 customer support.
            </p>
          </div>
        </div>

        {/* Version Footer */}
        <div className="text-center text-[11.5px] text-slate-400 font-medium pt-1">
          EDP Hydropower · Version 2.4.0
        </div>
      </div>
    </div>
  )
}

function Pillar({ icon: Icon, title, desc, color, bg }) {
  return (
    <div className="bg-white rounded-2xl p-3.5 shadow-card border border-blue-50 space-y-1.5">
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center"
        style={{ backgroundColor: bg, color }}
      >
        <Icon className="w-5 h-5" strokeWidth={2.2} />
      </div>
      <div className="text-[13px] font-extrabold text-[#0b1b3a]">{title}</div>
      <div className="text-[11px] text-slate-500 leading-snug">{desc}</div>
    </div>
  )
}
