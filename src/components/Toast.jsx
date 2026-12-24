'use client'

import React from 'react'
import { CheckCircle2, AlertCircle, X } from 'lucide-react'

export default function Toast({ toast, onClose }) {
  if (!toast) return null
  const isErr = toast.type === 'error'
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[calc(100%-32px)] max-w-[390px] animate-in fade-in slide-in-from-top-2 duration-200">
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-sm font-medium ${
          isErr
            ? 'bg-[#fff1f2] border-[#fecdd3] text-[#be123c]'
            : 'bg-[#ecfdf5] border-[#a7f3d0] text-[#065f46]'
        }`}
      >
        {isErr ? (
          <AlertCircle className="w-5 h-5 shrink-0 text-[#e11d48]" />
        ) : (
          <CheckCircle2 className="w-5 h-5 shrink-0 text-[#059669]" />
        )}
        <span className="flex-1 leading-snug">{toast.message}</span>
        <button type="button" onClick={onClose} className="p-0.5 opacity-60 hover:opacity-100 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
