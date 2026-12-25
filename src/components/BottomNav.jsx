'use client'

import React from 'react'
import { Home, Briefcase, FileText, User } from 'lucide-react'
import { RobotMachineIcon } from './BrandAssets'
import { t } from '@/lib/i18n'

export default function BottomNav({
  active = 'home',
  onNavigate,
  lang = 'English',
  workColor = 'blue',
  accountLabel = 'account',
}) {
  const isRedWork = workColor === 'red'

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 safe-bottom px-2 pb-1 pointer-events-none">
      <div className="bg-white/98 backdrop-blur-md rounded-2xl shadow-nav border border-blue-50/80 px-2 pt-2 pb-1.5 flex items-end justify-between relative pointer-events-auto">
        {/* Home */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex-1 flex flex-col items-center gap-0.5 py-0.5 cursor-pointer relative"
        >
          <Home
            className="w-6 h-6"
            fill={active === 'home' ? '#0b69ff' : 'none'}
            stroke={active === 'home' ? '#0b69ff' : '#4a5a75'}
            strokeWidth={2}
          />
          <span className={`text-[11px] font-semibold ${active === 'home' ? 'text-[#0b69ff]' : 'text-[#31415e]'}`}>
            {t(lang, 'home')}
          </span>
          {active === 'home' && (
            <span className="w-10 h-[3px] rounded-full bg-[#0b69ff] absolute -bottom-1.5" />
          )}
        </button>

        {/* Machine */}
        <button
          type="button"
          onClick={() => onNavigate('equipment')}
          className="flex-1 flex flex-col items-center gap-0.5 py-0.5 cursor-pointer relative"
        >
          <RobotMachineIcon
            className="w-6 h-6"
            color={active === 'equipment' ? '#0b69ff' : '#0e1c47'}
          />
          <span className={`text-[11px] font-semibold ${active === 'equipment' ? 'text-[#0b69ff]' : 'text-[#0e1c47]'}`}>
            {t(lang, 'machine')}
          </span>
          {active === 'equipment' && (
            <span className="w-10 h-[3px] rounded-full bg-[#0b69ff] absolute -bottom-1.5" />
          )}
        </button>

        {/* Center Work elevated button */}
        <button
          type="button"
          onClick={() => onNavigate('power')}
          className="flex-1 flex flex-col items-center gap-0.5 cursor-pointer -mt-7 relative"
        >
          <div
            className={`w-[54px] h-[54px] rounded-full flex items-center justify-center shadow-lg border-4 border-white transition-transform active:scale-95 ${
              active === 'power'
                ? 'bg-gradient-to-br from-[#00c4ff] to-[#0055ff] ring-2 ring-[#0b69ff]/30'
                : 'bg-gradient-to-br from-[#00a8ff] to-[#085bff]'
            }`}
          >
            <Briefcase className="w-6 h-6 text-white" strokeWidth={2.2} fill="white" />
          </div>
          <span className={`text-[11px] font-bold ${active === 'power' ? 'text-[#0b69ff]' : 'text-[#0e1c47]'}`}>
            {t(lang, 'work')}
          </span>
          {active === 'power' && (
            <span className="w-10 h-[3px] rounded-full bg-[#0b69ff] absolute -bottom-1.5" />
          )}
        </button>

        {/* Record */}
        <button
          type="button"
          onClick={() => onNavigate('record')}
          className="flex-1 flex flex-col items-center gap-0.5 py-0.5 cursor-pointer relative"
        >
          <FileText
            className="w-6 h-6"
            stroke={active === 'record' ? '#0b69ff' : '#0e1c47'}
            strokeWidth={2}
          />
          <span className={`text-[11px] font-semibold ${active === 'record' ? 'text-[#0b69ff]' : 'text-[#0e1c47]'}`}>
            {t(lang, 'record')}
          </span>
          {active === 'record' && (
            <span className="w-10 h-[3px] rounded-full bg-[#0b69ff] absolute -bottom-1.5" />
          )}
        </button>

        {/* Account */}
        <button
          type="button"
          onClick={() => onNavigate('account')}
          className="flex-1 flex flex-col items-center gap-0.5 py-0.5 cursor-pointer relative"
        >
          <User
            className="w-6 h-6"
            fill={active === 'account' ? '#0b69ff' : 'none'}
            stroke={active === 'account' ? '#0b69ff' : '#0e1c47'}
            strokeWidth={2}
          />
          <span className={`text-[11px] font-semibold ${active === 'account' ? 'text-[#0b69ff]' : 'text-[#0e1c47]'}`}>
            {accountLabel === 'myAccount' ? t(lang, 'myAccount') : t(lang, 'account')}
          </span>
          {active === 'account' && (
            <span className="w-10 h-[3px] rounded-full bg-[#0b69ff] absolute -bottom-1.5" />
          )}
        </button>
      </div>
    </nav>
  )
}
