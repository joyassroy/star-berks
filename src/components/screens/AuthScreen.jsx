'use client'

import React, { useState, useRef, useEffect } from 'react'
import { User, Lock, Users, Eye, EyeOff, ChevronDown } from 'lucide-react'
import { BrandLogo } from '@/components/BrandAssets'

const COUNTRIES = [
  { code: '+880', name: 'Bangladesh', flag: '🇧🇩' },
  { code: '+351', name: 'Portugal', flag: '🇵🇹' },
  { code: '+1', name: 'USA', flag: '🇺🇸' },
  { code: '+91', name: 'India', flag: '🇮🇳' },
  { code: '+86', name: 'China', flag: '🇨🇳' },
  { code: '+92', name: 'Pakistan', flag: '🇵🇰' },
]

export default function AuthScreen({ initialMode = 'login', settings = {}, onSuccess, showToast }) {
  const [mode, setMode] = useState(initialMode)
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  const [country, setCountry] = useState(COUNTRIES[0])
  const [countryOpen, setCountryOpen] = useState(false)
  const dropdownRef = useRef(null)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [referCode, setReferCode] = useState('')

  const isRegister = mode === 'register'
  const heroImage = settings.img_login_hero || settings.img_register_hero || '/images/hero-edp-auth.jpg'

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const params = new URLSearchParams(window.location.search)
      const urlRef =
        params.get('ref') ||
        params.get('refer') ||
        params.get('invite') ||
        params.get('code') ||
        ''
      const cleanRef = urlRef.trim().toUpperCase()
      if (cleanRef) {
        setReferCode(cleanRef)
        setMode('register')
        sessionStorage.setItem('edp_ref_code', cleanRef)
      } else {
        const savedRef = sessionStorage.getItem('edp_ref_code')
        if (savedRef) {
          setReferCode(savedRef.trim().toUpperCase())
        }
      }
    } catch {
      // ignore URL parsing errors
    }
  }, [])

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCountryOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login'
      const payload = isRegister
        ? { name, phone, countryCode: country.code, password, confirmPassword, referCode }
        : { phone, countryCode: country.code, password }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Authentication failed.', 'error')
        return
      }
      if (isRegister && typeof window !== 'undefined') {
        try {
          sessionStorage.removeItem('edp_ref_code')
        } catch {
          // ignore
        }
      }
      showToast(isRegister ? 'Account registered successfully!' : 'Sign in successful!', 'success')
      await onSuccess()
    } catch {
      showToast('Network error. Please try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh bg-white flex flex-col border-x-[2px] border-[#0a84ff]/30">
      {/* Top Hydropower hero (consistent across Login & Register) */}
      <div className="relative w-full overflow-hidden shrink-0 h-[240px]">
        <img
          src={heroImage}
          alt="EDP Hydropower"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0436a6]/35 via-transparent to-transparent" />
      </div>

      {/* Curved cyan-blue arch accent for Register */}
      <div className="relative -mt-12 flex-1 flex flex-col">
        {isRegister && (
          <div className="h-5 mx-0 rounded-t-[44px] bg-gradient-to-r from-[#00b4ff] via-[#007bff] to-[#00c4ff] -mb-3" />
        )}

        {/* Rounded white sheet overlapping hero */}
        <div className="relative bg-white rounded-t-[36px] flex-1 px-6 pt-12 pb-10 flex flex-col">
          {/* Centered glowing blue water-drop + lightning logo */}
          <div className="absolute -top-11 left-1/2 -translate-x-1/2">
            <BrandLogo size={84} className="p-[3px]" />
          </div>

          <h1 className="text-center text-[29px] font-extrabold tracking-tight text-[#071f5e] mb-7">
            EDP Hydropower
          </h1>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isRegister && (
              <div className="flex items-center gap-3 h-[52px] px-2.5 rounded-full border-[1.5px] border-[#8cc5f8] bg-white focus-within:border-[#007aff] transition-colors shadow-[0_2px_8px_rgba(0,115,255,0.06)]">
                <div className="w-9 h-9 rounded-full bg-[#ebf4ff] flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-[#0066ff]" fill="#0066ff" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full bg-transparent outline-none text-[15px] text-[#0e1c47] placeholder:text-[#64748b]"
                  required
                />
              </div>
            )}

            {/* Phone with clickable +880 country code (no flag, no arrow) */}
            <div ref={dropdownRef} className="relative">
              <div className="flex items-center gap-2 h-[52px] px-2.5 rounded-full border-[1.5px] border-[#8cc5f8] bg-white focus-within:border-[#007aff] transition-colors shadow-[0_2px_8px_rgba(0,115,255,0.06)]">
                {!isRegister && (
                  <div className="w-9 h-9 rounded-full bg-[#ebf4ff] flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-[#0066ff]" fill="#0066ff" />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setCountryOpen((o) => !o)}
                  className={`text-[#0062e6] font-extrabold text-[14.5px] shrink-0 cursor-pointer py-1 px-2 rounded-full hover:bg-[#ebf4ff] transition-colors ${isRegister ? 'ml-1' : ''}`}
                  aria-label="Select country code"
                >
                  {country.code}
                </button>

                <span className="w-[1.5px] h-6 bg-[#007aff]/60 shrink-0" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter phone number"
                  className="w-full bg-transparent outline-none text-[15px] text-[#0e1c47] placeholder:text-[#64748b] min-w-0"
                  required
                />
              </div>

              {countryOpen && (
                <div className="absolute left-2 top-[58px] z-40 w-[200px] bg-white border border-[#cce3ff] rounded-2xl shadow-[0_12px_32px_rgba(0,70,180,0.16)] overflow-hidden py-1">
                  {COUNTRIES.map((c) => {
                    const active = c.code === country.code
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setCountry(c)
                          setCountryOpen(false)
                        }}
                        className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left text-[13.5px] font-semibold transition-colors cursor-pointer ${
                          active ? 'bg-[#ebf4ff] text-[#0066ff]' : 'text-[#0e1c47] hover:bg-slate-50'
                        }`}
                      >
                        <span>{c.name}</span>
                        <span className="font-bold text-[12.5px] opacity-85">{c.code}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Password */}
            <div className="flex items-center gap-3 h-[52px] px-2.5 rounded-full border-[1.5px] border-[#8cc5f8] bg-white focus-within:border-[#007aff] transition-colors shadow-[0_2px_8px_rgba(0,115,255,0.06)]">
              <div className="w-9 h-9 rounded-full bg-[#ebf4ff] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-[#0066ff]" fill="#0066ff" stroke="#0066ff" />
              </div>
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-transparent outline-none text-[15px] text-[#0e1c47] placeholder:text-[#64748b]"
                required
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="text-slate-400 hover:text-[#0066ff] pr-2 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {isRegister && (
              <>
                <div className="flex items-center gap-3 h-[52px] px-2.5 rounded-full border-[1.5px] border-[#8cc5f8] bg-white focus-within:border-[#007aff] transition-colors shadow-[0_2px_8px_rgba(0,115,255,0.06)]">
                  <div className="w-9 h-9 rounded-full bg-[#ebf4ff] flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5 text-[#0066ff]" fill="#0066ff" stroke="#0066ff" />
                  </div>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Enter your confirm Password"
                    className="w-full bg-transparent outline-none text-[15px] text-[#0e1c47] placeholder:text-[#64748b]"
                    required
                  />
                </div>

                <div className="flex items-center gap-3 h-[52px] px-2.5 rounded-full border-[1.5px] border-[#8cc5f8] bg-white focus-within:border-[#007aff] transition-colors shadow-[0_2px_8px_rgba(0,115,255,0.06)]">
                  <div className="w-9 h-9 rounded-full bg-[#ebf4ff] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5 text-[#0066ff]" fill="#0066ff" />
                  </div>
                  <input
                    type="text"
                    value={referCode}
                    onChange={(e) => setReferCode(e.target.value)}
                    placeholder="Refer code"
                    className="w-full bg-transparent outline-none text-[15px] text-[#0e1c47] placeholder:text-[#64748b]"
                  />
                </div>
              </>
            )}

            {/* Cyan-Blue Gradient Pill Button */}
            <div className="pt-3 flex justify-center">
              <div className={`${isRegister ? 'w-[90%]' : 'w-full'} p-[2px] rounded-full bg-gradient-to-r from-[#008cff] via-[#0066ff] to-[#00a2ff] shadow-[0_8px_22px_rgba(0,110,255,0.3)]`}>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-[48px] rounded-full bg-gradient-to-r from-[#00d4ff] via-[#0078ff] to-[#00d0ff] text-white font-extrabold text-[19px] tracking-wide active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-60 border border-white/40"
                >
                  {loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
                </button>
              </div>
            </div>
          </form>

          {/* Toggle link */}
          <p className="text-center text-[15px] text-[#0b1f54] mt-6">
            {isRegister ? (
              <>
                Already have an Account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-[#0066ff] font-extrabold hover:underline cursor-pointer"
                >
                  Login
                </button>
              </>
            ) : (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-[#0066ff] font-extrabold hover:underline cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
