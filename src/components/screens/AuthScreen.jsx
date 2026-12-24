'use client'

import React, { useState } from 'react'
import { User, Lock, Users, Eye, EyeOff } from 'lucide-react'
import { BrandLogo } from '@/components/BrandAssets'

export default function AuthScreen({ initialMode = 'login', onSuccess, showToast }) {
  const [mode, setMode] = useState(initialMode)
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [referCode, setReferCode] = useState('')

  const isRegister = mode === 'register'

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login'
      const payload = isRegister
        ? { name, phone, password, confirmPassword, referCode }
        : { phone, password }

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
      showToast(isRegister ? 'Account registered successfully!' : 'Welcome back!', 'success')
      await onSuccess()
    } catch {
      showToast('Network error. Please try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  function fillDemo() {
    setMode('login')
    setPhone('01783148871')
    setPassword('password123')
  }

  return (
    <div className="min-h-dvh bg-white flex flex-col">
      {/* Top solar & wind hero */}
      <div className="relative h-[230px] w-full overflow-hidden shrink-0">
        <img
          src="/images/hero-auth.jpg"
          alt="Solar panels and wind turbines"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-sky-400/10 via-transparent to-black/15" />
      </div>

      {/* Rounded white sheet overlapping banner */}
      <div className="relative -mt-10 bg-white rounded-t-[32px] flex-1 px-6 pt-12 pb-8 flex flex-col">
        {/* Centered circular emblem */}
        <div className="absolute -top-11 left-1/2 -translate-x-1/2">
          <BrandLogo size={84} className="p-[4px]" />
        </div>

        <h1
          className={`text-center text-[31px] font-extrabold tracking-tight mb-6 ${
            isRegister ? 'text-[#008844]' : 'text-[#0f172a]'
          }`}
        >
          StarBucks
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div className="flex items-center gap-3 h-[54px] px-4 rounded-full border-[1.5px] border-[#118c4f]/70 bg-white focus-within:border-[#007a3d] transition-colors">
              <User className="w-6 h-6 text-[#00944c] shrink-0" fill="#00944c" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full bg-transparent outline-none text-[15px] text-[#0e1c47] placeholder:text-[#6b7280]"
                required
              />
            </div>
          )}

          {/* Phone with +880 > */}
          <div
            className={`flex items-center gap-3 h-[54px] px-4 rounded-full border-[1.5px] bg-white transition-colors ${
              isRegister
                ? 'border-[#118c4f]/70 focus-within:border-[#007a3d]'
                : 'border-[#d1d5db] focus-within:border-[#008c45]'
            }`}
          >
            <span className="text-[#008844] font-bold text-[15px] flex items-center gap-1 shrink-0 select-none">
              +880 <span className="text-lg leading-none">&rsaquo;</span>
            </span>
            <span className="w-[1.5px] h-6 bg-[#118c4f]/50 shrink-0" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter phone number"
              className="w-full bg-transparent outline-none text-[15px] text-[#0e1c47] placeholder:text-[#6b7280]"
              required
            />
          </div>

          {/* Password */}
          <div
            className={`flex items-center gap-3 h-[54px] px-4 rounded-full border-[1.5px] bg-white transition-colors ${
              isRegister
                ? 'border-[#118c4f]/70 focus-within:border-[#007a3d]'
                : 'border-[#d1d5db] focus-within:border-[#008c45]'
            }`}
          >
            <Lock className="w-5 h-5 text-[#00944c] shrink-0" fill="#00944c" stroke="#00944c" />
            <input
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full bg-transparent outline-none text-[15px] text-[#0e1c47] placeholder:text-[#6b7280]"
              required
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Toggle password visibility"
            >
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {isRegister && (
            <>
              <div className="flex items-center gap-3 h-[54px] px-4 rounded-full border-[1.5px] border-[#118c4f]/70 bg-white focus-within:border-[#007a3d] transition-colors">
                <Lock className="w-5 h-5 text-[#00944c] shrink-0" fill="#00944c" stroke="#00944c" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter your confirm Password"
                  className="w-full bg-transparent outline-none text-[15px] text-[#0e1c47] placeholder:text-[#6b7280]"
                  required
                />
              </div>

              <div className="flex items-center gap-3 h-[54px] px-4 rounded-full border-[1.5px] border-[#118c4f]/70 bg-white focus-within:border-[#007a3d] transition-colors">
                <Users className="w-6 h-6 text-[#00944c] shrink-0" fill="#00944c" />
                <input
                  type="text"
                  value={referCode}
                  onChange={(e) => setReferCode(e.target.value)}
                  placeholder="Refer code"
                  className="w-full bg-transparent outline-none text-[15px] text-[#0e1c47] placeholder:text-[#6b7280]"
                />
              </div>
            </>
          )}

          {/* Action button */}
          <div className="pt-3 flex justify-center">
            {isRegister ? (
              <div className="w-[88%] p-[3px] rounded-full border-[1.5px] border-[#008c45]">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-[50px] rounded-full bg-gradient-to-b from-[#0b9e54] to-[#007c3c] text-white font-bold text-[20px] tracking-wide shadow-md active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Please wait...' : 'Register'}
                </button>
              </div>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="w-full h-[52px] rounded-full bg-[#008a45] hover:bg-[#007a3d] text-white font-bold text-[19px] tracking-wide shadow-md active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            )}
          </div>
        </form>

        {/* Toggle link */}
        <p className="text-center text-[15px] text-[#0e1c47] mt-6">
          {isRegister ? (
            <>
              Already have an Account?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-[#008c45] font-bold hover:underline cursor-pointer"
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
                className="text-[#008c45] font-bold hover:underline cursor-pointer"
              >
                Sign Up
              </button>
            </>
          )}
        </p>

        {/* Subtle demo shortcut */}
        <div className="mt-auto pt-8 text-center">
          <button
            type="button"
            onClick={fillDemo}
            className="text-xs text-[#008c45]/80 bg-[#edf9f2] border border-[#008c45]/20 px-3 py-1.5 rounded-full hover:bg-[#dff4e7] transition-colors cursor-pointer"
          >
            Fill Demo Account: 01783148871 / password123
          </button>
        </div>
      </div>
    </div>
  )
}
