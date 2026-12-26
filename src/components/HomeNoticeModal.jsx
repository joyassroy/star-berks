'use client'

import React from 'react'
import { X, Bell, Check } from 'lucide-react'

function renderFormattedNotice(text) {
  const parts = String(text || '').split(/(\[\[.*?\]\])/g)
  return parts.map((part, idx) => {
    if (part.startsWith('[[') && part.endsWith(']]') && part.length > 4) {
      return (
        <span key={idx} className="text-[#ffe600] font-bold">
          {part.slice(2, -2)}
        </span>
      )
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>
  })
}

export default function HomeNoticeModal({ open, title = 'Notice', body = '', onClose }) {
  if (!open || !body?.trim()) return null

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-[3px] flex items-center justify-center p-5"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[360px] pt-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Overlapping 3D-style Blue Megaphone Icon on top-left */}
        <div className="absolute -top-1 -left-2 z-20 w-[76px] h-[76px] pointer-events-none drop-shadow-[0_6px_14px_rgba(0,115,255,0.65)]">
          <svg viewBox="0 0 96 96" className="w-full h-full">
            <defs>
              <linearGradient id="megaBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#0066ff" />
                <stop offset="100%" stopColor="#0038b8" />
              </linearGradient>
              <linearGradient id="megaRim" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#bfdbfe" />
              </linearGradient>
            </defs>
            {/* Sound waves */}
            <path d="M74 20 L84 14" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M78 31 L90 29" stroke="#00a2ff" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M75 43 L86 46" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
            {/* Handle */}
            <path
              d="M28 56 L36 74 C37.5 77 41 78.2 44 77 L46 76 C49 74.5 50 71 48.5 68 L41 51 Z"
              fill="#004de6"
              stroke="#60a5fa"
              strokeWidth="1.5"
            />
            {/* Back cap */}
            <ellipse cx="22" cy="48" rx="9" ry="11" transform="rotate(-18 22 48)" fill="#003fb3" stroke="#93c5fd" strokeWidth="2" />
            {/* Cone */}
            <path
              d="M24 38 L62 18 L72 52 L28 56 Z"
              fill="url(#megaBody)"
              stroke="#e0f2fe"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Front bell rim */}
            <ellipse cx="67" cy="35" rx="9" ry="18" transform="rotate(-16 67 35)" fill="url(#megaRim)" stroke="#0066ff" strokeWidth="2.5" />
            <ellipse cx="68" cy="35" rx="5" ry="12" transform="rotate(-16 68 35)" fill="#022c7a" />
            {/* Shine */}
            <path d="M31 41 L55 29" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          </svg>
        </div>

        {/* Glowing Dark Navy Notice Card */}
        <div className="relative rounded-[26px] bg-gradient-to-b from-[#062b70] via-[#031947] to-[#021235] border-[1.5px] border-[#00b4ff]/85 shadow-[0_0_32px_rgba(0,140,255,0.45),inset_0_0_24px_rgba(0,130,255,0.22)] px-5 pt-11 pb-6 text-white overflow-hidden">
          {/* Top-right subtle inner glow */}
          <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#00a2ff]/20 blur-2xl" />
          {/* Bottom glowing blue wave curves */}
          <svg
            viewBox="0 0 360 70"
            className="pointer-events-none absolute bottom-0 left-0 w-full h-14 opacity-55"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="noticeWave" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0080ff" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#00c8ff" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#0080ff" stopOpacity="0.65" />
              </linearGradient>
            </defs>
            <path d="M0,45 Q70,5 150,48 T360,30 L360,70 L0,70 Z" fill="url(#noticeWave)" />
          </svg>

          {/* Close X Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notice"
            className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full border border-white/55 bg-[#04235e]/80 text-white flex items-center justify-center hover:bg-[#0a3b94] active:scale-95 transition cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={2.6} />
          </button>

          {/* Centered Header Banner Tab */}
          <div className="relative z-10 -mt-14 mb-5 flex justify-center">
            <div className="px-7 py-2 rounded-b-2xl rounded-t-xl bg-gradient-to-r from-[#0059ff] via-[#0095ff] to-[#0059ff] border border-[#7dd3fc]/80 shadow-[0_6px_18px_rgba(0,145,255,0.55)] flex items-center gap-2">
              <Bell className="w-5 h-5 text-white" fill="white" />
              <span className="text-[20px] font-extrabold tracking-tight text-white">
                {title || 'Notice'}
              </span>
            </div>
          </div>

          {/* Bengali Notice Body */}
          <div className="relative z-10 text-[15px] leading-[1.75] text-white/95 font-medium whitespace-pre-line break-words max-h-[52dvh] overflow-y-auto px-1">
            {renderFormattedNotice(body)}
          </div>

          {/* Glowing Divider with Center Diamond */}
          <div className="relative z-10 my-5 flex items-center justify-center gap-2">
            <div className="flex-1 h-[1.5px] bg-gradient-to-r from-transparent via-[#00a2ff]/80 to-[#00c8ff]" />
            <div className="w-2.5 h-2.5 rotate-45 bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]" />
            <div className="flex-1 h-[1.5px] bg-gradient-to-l from-transparent via-[#00a2ff]/80 to-[#00c8ff]" />
          </div>

          {/* I Understand Button */}
          <div className="relative z-10 flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-8 rounded-full bg-gradient-to-r from-[#0055ff] via-[#008cff] to-[#0055ff] border border-sky-300/70 text-white font-extrabold text-[15.5px] shadow-[0_6px_22px_rgba(0,120,255,0.55)] flex items-center gap-2 active:scale-95 transition-transform cursor-pointer"
            >
              <span className="w-5 h-5 rounded-full bg-white text-[#0066ff] flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" strokeWidth={3.2} />
              </span>
              I Understand
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
