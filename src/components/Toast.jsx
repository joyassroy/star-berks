'use client'

import React from 'react'

export default function Toast({ toast, onClose }) {
  if (!toast) return null
  const isErr = toast.type === 'error'
  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center pointer-events-none px-6"
      role="status"
      aria-live="polite"
    >
      <div
        onClick={onClose}
        className={`pointer-events-auto max-w-[300px] px-6 py-3.5 rounded-xl shadow-[0_12px_36px_rgba(0,0,0,0.28)] text-center text-[15px] font-semibold leading-snug tracking-wide text-white backdrop-blur-sm transition-all ${
          isErr ? 'bg-[#7f1d1d]/95' : 'bg-[#222222]/92'
        }`}
      >
        {toast.message}
      </div>
    </div>
  )
}
