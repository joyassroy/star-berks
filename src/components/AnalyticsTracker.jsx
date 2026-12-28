'use client'

import { useEffect } from 'react'

function sendTrack(type, label) {
  try {
    const payload = JSON.stringify({ type, label })
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/track', new Blob([payload], { type: 'application/json' }))
      return
    }
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {})
  } catch {
    // ignore tracking errors
  }
}

export default function AnalyticsTracker() {
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.location.pathname.startsWith('/jexo-ctrl-x9k4m2')) return
    if (window.location.pathname.startsWith('/sa-vault-z7q9m4x2')) return

    // Record visit once per session/load
    sendTrack('visit', window.location.pathname || '/')

    const onClick = (e) => {
      const btn = e.target?.closest?.('button, a, [data-track]')
      if (!btn) return
      const raw =
        btn.getAttribute('data-track') ||
        btn.getAttribute('aria-label') ||
        btn.textContent ||
        ''
      const clean = raw.replace(/\s+/g, ' ').trim().slice(0, 48)
      if (clean && clean.length >= 2) {
        sendTrack('click', clean)
      }
    }

    document.addEventListener('click', onClick, { capture: true, passive: true })
    return () => document.removeEventListener('click', onClick, { capture: true })
  }, [])

  return null
}
