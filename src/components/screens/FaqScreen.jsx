'use client'

import React, { useState } from 'react'
import { ChevronLeft, HelpCircle, ChevronDown } from 'lucide-react'
import { t } from '@/lib/i18n'

export default function FaqScreen({ lang = 'English', faqs = [], onBack }) {
  const [openId, setOpenId] = useState(faqs[0]?.id || null)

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
        <h1 className="text-[20px] font-extrabold tracking-tight">{t(lang, 'faq')}</h1>
        <div className="w-9" />
      </div>

      {/* Intro Banner */}
      <div className="px-3 mt-3.5">
        <div className="bg-white rounded-2xl p-4 shadow-card border border-blue-50 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#eaf2ff] text-[#0066ff] flex items-center justify-center shrink-0">
            <HelpCircle className="w-6 h-6" strokeWidth={2.3} />
          </div>
          <div>
            <div className="text-[15px] font-extrabold text-[#0b1b3a]">{t(lang, 'faqTitle')}</div>
            <div className="text-[12px] text-slate-500 mt-0.5">
              {t(lang, 'faqSub')}
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Accordion List */}
      <div className="px-3 mt-3 space-y-2.5">
        {faqs.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-sm font-medium">
            No FAQs published yet.
          </div>
        ) : (
          faqs.map((item, idx) => {
            const isOpen = openId === item.id
            return (
              <div
                key={item.id || idx}
                className="bg-white rounded-2xl shadow-card border border-blue-50 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#0066ff] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-[13.5px] font-bold text-[#0b1b3a] leading-snug">
                      {item.question}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#0066ff] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-[13px] text-slate-600 leading-relaxed border-t border-slate-100 bg-[#f8fbff]">
                    {item.answer}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
