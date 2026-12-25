'use client'

import React from 'react'

export function BrandLogo({ size = 64, className = '' }) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-full bg-white flex items-center justify-center shadow-[0_6px_18px_rgba(0,115,255,0.35)] p-[3px] shrink-0 ${className}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="EDP Hydropower emblem">
        <defs>
          <linearGradient id="edpCircleGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00d2ff" />
            <stop offset="48%" stopColor="#0082ff" />
            <stop offset="100%" stopColor="#0044ff" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="48" fill="url(#edpCircleGrad)" />
        {/* Water drop outline */}
        <path
          d="M50 15C50 15 24 44.5 24 61.5C24 76.2 35.6 87 50 87C64.4 87 76 76.2 76 61.5C76 44.5 50 15 50 15Z"
          fill="#0066ff"
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Subtle inner cyan highlight */}
        <path
          d="M50 21C50 21 29.5 46.5 29.5 60.5C29.5 72.1 38.7 81 50 81C61.3 81 70.5 72.1 70.5 60.5C70.5 46.5 50 21 50 21Z"
          fill="none"
          stroke="#6ce5ff"
          strokeWidth="1.8"
          opacity="0.7"
        />
        {/* White lightning bolt */}
        <path
          d="M55 34L36 60H49.5L44.5 79L65 51H51L55 34Z"
          fill="#ffffff"
        />
      </svg>
    </div>
  )
}

export function NagadIcon({ size = 36 }) {
  return (
    <div style={{ width: size, height: size }} className="rounded-xl bg-[#fff3ed] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 40 40" className="w-[78%] h-[78%]">
        <path d="M20 4c8.8 0 16 7.2 16 16s-7.2 16-16 16S4 28.8 4 20c0-3.2 1-6.2 2.6-8.7-.2 3.3 1.4 6.5 4.2 8.2-.7-3.4.3-7.2 3-9.8 1.8-1.7 4-2.7 6.2-3.1-.6 2.1-.1 4.4 1.3 6.2 1.2-2.7 3.8-4.7 6.9-5.1C25.8 5.4 23 4 20 4z" fill="url(#nagadGrad)" />
        <circle cx="19" cy="23" r="6" fill="#ff3b1f" />
        <path d="M16 23.5c1.5 1.8 4.5 1.8 6 0" stroke="#ffd400" strokeWidth="2" strokeLinecap="round" fill="none" />
        <defs>
          <linearGradient id="nagadGrad" x1="4" y1="4" x2="36" y2="36">
            <stop offset="0%" stopColor="#ffae00" />
            <stop offset="60%" stopColor="#f9411b" />
            <stop offset="100%" stopColor="#d90e26" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}

export function BkashIcon({ size = 36 }) {
  return (
    <div style={{ width: size, height: size }} className="rounded-xl bg-[#e2136e] flex items-center justify-center shrink-0 shadow-sm">
      <svg viewBox="0 0 40 40" className="w-[72%] h-[72%]">
        <polygon points="8,11 23,14 19,25" fill="#ffffff" />
        <polygon points="23,14 33,12 24,22" fill="#ffc2dc" />
        <polygon points="19,25 24,22 30,29 14,31" fill="#ffffff" />
        <polygon points="13,12 18,7 22,13" fill="#ffd9ea" />
      </svg>
    </div>
  )
}

export function UsdtIcon({ size = 36, variant = 'green' }) {
  const bg = variant === 'emerald' ? '#26a17b' : '#00a859'
  return (
    <div
      style={{ width: size, height: size, backgroundColor: bg }}
      className="rounded-full flex items-center justify-center text-white font-bold shrink-0 shadow-sm"
    >
      {variant === 'emerald' ? (
        <svg viewBox="0 0 36 36" className="w-[65%] h-[65%]" fill="none">
          <path d="M9 10h18v4.5h-6.5V27h-5V14.5H9V10z" fill="#fff" />
          <ellipse cx="18" cy="18.5" rx="11.5" ry="3.2" stroke="#fff" strokeWidth="2.2" />
        </svg>
      ) : (
        <span style={{ fontSize: size * 0.52 }} className="leading-none">$</span>
      )}
    </div>
  )
}

export function RobotMachineIcon({ className = 'w-6 h-6', color = '#0e1c47' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <line x1="16" y1="4" x2="16" y2="9" />
      <circle cx="16" cy="4" r="1.5" fill={color} stroke="none" />
      <rect x="7" y="9" width="18" height="16" rx="4" />
      <line x1="4" y1="15" x2="7" y2="15" />
      <line x1="25" y1="15" x2="28" y2="15" />
      <circle cx="12.5" cy="15.5" r="1.6" fill={color} stroke="none" />
      <circle cx="19.5" cy="15.5" r="1.6" fill={color} stroke="none" />
      <path d="M12 20.5h8" />
    </svg>
  )
}

export function SupportFloatButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Customer Support"
      className="fixed bottom-24 right-[max(14px,calc(50%-201px))] z-40 w-12 h-12 rounded-full bg-gradient-to-br from-[#00b4ff] to-[#0867ff] text-white shadow-lg flex items-center justify-center border-2 border-white active:scale-95 transition-transform cursor-pointer"
    >
      <svg viewBox="0 0 28 28" className="w-6 h-6" fill="currentColor">
        <path d="M14 4C8.48 4 4 7.82 4 12.53c0 2.58 1.35 4.89 3.47 6.45L6.5 23.5l4.84-2.29c.86.17 1.75.26 2.66.26 5.52 0 10-3.82 10-8.94C24 7.82 19.52 4 14 4z" fill="white" />
        <circle cx="10.2" cy="12.6" r="1.4" fill="#0867ff" />
        <circle cx="14" cy="12.6" r="1.4" fill="#0867ff" />
        <circle cx="17.8" cy="12.6" r="1.4" fill="#0867ff" />
      </svg>
    </button>
  )
}
