'use client'

import React, { useState, useEffect, useCallback } from 'react'
import {
  ShieldAlert,
  ArrowDownCircle,
  ArrowUpCircle,
  Users,
  Activity,
  MousePointerClick,
  Sliders,
  LogOut,
  RefreshCw,
  Menu,
  X,
  Search,
  ChevronRight,
  Lock,
  Eye,
  EyeOff,
  History,
  Globe,
} from 'lucide-react'
import Toast from './Toast'
import { formatBDT } from '@/lib/i18n'

const TABS = [
  { id: 'overview', label: 'Overview', icon: ShieldAlert },
  { id: 'deposits', label: 'Accepted Deposits', icon: ArrowDownCircle },
  { id: 'withdrawals', label: 'Confirmed Withdraws', icon: ArrowUpCircle },
  { id: 'users', label: 'Users & IPs', icon: Users },
  { id: 'logins', label: 'Login Logs (IP)', icon: Activity },
  { id: 'analytics', label: 'Visits & Clicks', icon: MousePointerClick },
  { id: 'audit', label: 'Admin Audit Logs', icon: History },
  { id: 'advanced', label: 'Advanced Settings', icon: Sliders },
]

export default function SuperAdminClient({ initialAdmin }) {
  const [admin, setAdmin] = useState(initialAdmin)
  const [tab, setTab] = useState('overview')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast((p) => (p?.message === message ? null : p)), 3200)
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/super-admin/dashboard', { cache: 'no-store' })
      if (res.status === 401) {
        setAdmin(null)
        setData(null)
        return
      }
      const json = await res.json()
      setAdmin(json.admin)
      setData(json)
    } catch {
      showToast('Failed to load super admin data.', 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    if (admin) loadData()
  }, [admin, loadData])

  async function handleLogout() {
    await fetch('/api/super-admin/logout', { method: 'POST' })
    setAdmin(null)
    setData(null)
    showToast('Logged out from Super Admin.')
  }

  function selectTab(next) {
    setTab(next)
    setDrawerOpen(false)
  }

  if (!admin) {
    return (
      <div className="min-h-dvh bg-[#070716] text-white flex flex-col justify-center px-5 py-10">
        <Toast toast={toast} onClose={() => setToast(null)} />
        <SuperLoginForm
          onSuccess={(adm) => {
            setAdmin(adm)
            showToast('Welcome to Super Admin Vault!')
          }}
          showToast={showToast}
        />
      </div>
    )
  }

  const activeObj = TABS.find((t) => t.id === tab) || TABS[0]
  const ActiveIcon = activeObj.icon

  return (
    <div className="min-h-dvh bg-[#070917] text-slate-100 flex flex-col pb-8 relative overflow-x-hidden">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 bg-[#0b0e26]/95 backdrop-blur-md border-b border-violet-500/25 px-3 py-2.5 flex items-center justify-between gap-2 shadow-lg">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="w-9 h-9 rounded-xl bg-violet-950/80 hover:bg-violet-900 border border-violet-500/40 flex items-center justify-center text-white cursor-pointer shrink-0"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shrink-0">
              <ActiveIcon className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-extrabold leading-tight truncate text-white">{activeObj.label}</div>
              <div className="text-[10px] text-violet-300 truncate">SUPER ADMIN · {admin.username}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={loadData}
            className="w-9 h-9 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-violet-300 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-9 h-9 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 flex items-center justify-center text-rose-400 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Slide-out Drawer */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" onClick={() => setDrawerOpen(false)} />
        <aside
          className={`absolute top-0 left-0 bottom-0 w-[280px] max-w-[84vw] bg-gradient-to-b from-[#0f0b29] via-[#0b0e24] to-[#060814] border-r border-violet-500/30 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="px-4 py-4 border-b border-violet-500/20 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-[14.5px] font-extrabold text-white truncate">Super Admin</div>
                <div className="text-[10.5px] text-violet-300 font-semibold truncate">Control Vault · {admin.username}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="w-8 h-8 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
            {TABS.map((item) => {
              const Icon = item.icon
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-left transition cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-800 text-violet-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[13px] font-bold flex-1 truncate">{item.label}</span>
                  <ChevronRight className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-500'}`} />
                </button>
              )
            })}
          </nav>

          <div className="p-3 border-t border-violet-500/20">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full h-10 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log Out
            </button>
          </div>
        </aside>
      </div>

      {/* Main Content */}
      <main className="p-3 space-y-3 flex-1">
        {!data ? (
          <div className="text-center py-14 text-slate-400 text-sm">Loading Super Admin Vault...</div>
        ) : (
          <>
            {tab === 'overview' && <OverviewSection summary={data.summary} onJump={selectTab} />}
            {tab === 'deposits' && <MoneyListSection items={data.acceptedDeposits} type="deposit" />}
            {tab === 'withdrawals' && <MoneyListSection items={data.confirmedWithdrawals} type="withdraw" />}
            {tab === 'users' && <UsersIpSection users={data.users} />}
            {tab === 'logins' && <LoginLogsSection logs={data.loginLogs} />}
            {tab === 'analytics' && <AnalyticsSection daily={data.dailyStats} clicks={data.topClicks} summary={data.summary} />}
            {tab === 'audit' && <AuditSection logs={data.auditLogs} />}
            {tab === 'advanced' && (
              <AdvancedSettingsSection
                admin={admin}
                settings={data.settings}
                onRefresh={loadData}
                showToast={showToast}
              />
            )}
          </>
        )}
      </main>
    </div>
  )
}

function SuperLoginForm({ onSuccess, showToast }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/super-admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const json = await res.json()
      if (!res.ok) return showToast(json.error || 'Access denied.', 'error')
      onSuccess(json.admin)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="w-full max-w-[360px] mx-auto bg-[#0f132e] border border-violet-500/35 rounded-3xl p-6 space-y-4 shadow-2xl">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg">
          <ShieldAlert className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-[20px] font-extrabold">Super Admin Vault</h1>
        <p className="text-xs text-slate-400">Restricted control, IP tracking &amp; analytics</p>
      </div>

      <input
        type="text"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Super Admin Username"
        className="w-full h-11 px-4 rounded-xl bg-slate-900 border border-slate-700 text-sm outline-none focus:border-violet-500"
        required
      />
      <div className="flex items-center h-11 px-4 rounded-xl bg-slate-900 border border-slate-700 focus-within:border-violet-500">
        <Lock className="w-4 h-4 text-violet-400 mr-2 shrink-0" />
        <input
          type={showPwd ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="flex-1 bg-transparent text-sm outline-none"
          required
        />
        <button type="button" onClick={() => setShowPwd((v) => !v)} className="text-slate-400 cursor-pointer">
          {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full h-11 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-extrabold text-sm cursor-pointer disabled:opacity-60"
      >
        {loading ? 'Verifying...' : 'Unlock Super Panel'}
      </button>
    </form>
  )
}

function SearchBox({ value, onChange, placeholder, count, total }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 bg-[#101531] border border-violet-500/25 focus-within:border-violet-400 rounded-xl px-3 h-10">
        <Search className="w-4 h-4 text-violet-400 shrink-0" />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none text-xs text-white placeholder:text-slate-500"
        />
        {value && (
          <button type="button" onClick={() => onChange('')} className="text-slate-400 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {value.trim() && (
        <div className="text-[11px] text-slate-400 px-1">
          Showing <b className="text-violet-300">{count}</b> of {total}
        </div>
      )}
    </div>
  )
}

function OverviewSection({ summary, onJump }) {
  const cards = [
    { label: 'Accepted Deposits', value: `৳${formatBDT(summary.totalAcceptedDepositBDT)}`, sub: `${summary.acceptedDepositCount} confirmed`, color: 'text-emerald-400', target: 'deposits' },
    { label: 'Confirmed Withdraws', value: `৳${formatBDT(summary.totalConfirmedWithdrawBDT)}`, sub: `${summary.confirmedWithdrawCount} paid`, color: 'text-rose-400', target: 'withdrawals' },
    { label: "Today's Visits", value: summary.todayVisits, sub: `${summary.todayUniqueIps} unique IPs today`, color: 'text-sky-400', target: 'analytics' },
    { label: "Today's Clicks", value: summary.todayClicks, sub: `${summary.totalClicks} total clicks`, color: 'text-amber-400', target: 'analytics' },
    { label: 'Total Users', value: summary.totalUsers, sub: `${summary.uniqueIps} unique devices/IPs`, color: 'text-violet-300', target: 'users' },
    { label: 'Total Visits', value: summary.totalVisits, sub: 'All time recorded', color: 'text-cyan-300', target: 'analytics' },
  ]
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {cards.map((c) => (
        <button
          key={c.label}
          type="button"
          onClick={() => onJump(c.target)}
          className="bg-[#101531] border border-violet-500/20 rounded-2xl p-3.5 text-left space-y-1 cursor-pointer active:scale-[0.98] transition"
        >
          <div className="text-[11px] text-slate-400 font-semibold">{c.label}</div>
          <div className={`text-[18px] font-extrabold leading-tight ${c.color}`}>{c.value}</div>
          <div className="text-[10.5px] text-slate-500">{c.sub}</div>
        </button>
      ))}
    </div>
  )
}

function MoneyListSection({ items = [], type }) {
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()
  const filtered = !q
    ? items
    : items.filter((i) =>
        [i.id, i.user_name, i.user_phone, i.display_amount, i.method, i.txid, i.target_address, i.created_at]
          .some((f) => String(f || '').toLowerCase().includes(q))
      )

  const totalFilteredBDT = filtered.reduce((sum, item) => sum + Number(item.bdt_value || 0), 0)
  const totalAllBDT = items.reduce((sum, item) => sum + Number(item.bdt_value || 0), 0)

  return (
    <div className="space-y-2.5">
      {/* Total Money Summary Card */}
      <div
        className={`rounded-2xl p-4 border flex items-center justify-between gap-2 ${
          type === 'deposit'
            ? 'bg-emerald-950/50 border-emerald-500/35 text-emerald-100'
            : 'bg-rose-950/50 border-rose-500/35 text-rose-100'
        }`}
      >
        <div>
          <div className="text-[11px] font-semibold opacity-80">
            {type === 'deposit' ? 'Total Accepted Deposits' : 'Total Confirmed Withdraws'}
          </div>
          <div
            className={`text-[22px] font-extrabold leading-tight mt-0.5 ${
              type === 'deposit' ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            ৳{formatBDT(q ? totalFilteredBDT : totalAllBDT)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10.5px] opacity-75">Total Count</div>
          <div className="text-[18px] font-extrabold">{q ? `${filtered.length}/${items.length}` : items.length}</div>
        </div>
      </div>

      <SearchBox
        value={search}
        onChange={setSearch}
        placeholder="Search name, phone, amount, method, TxID..."
        count={filtered.length}
        total={items.length}
      />
      {filtered.length === 0 ? (
        <div className="bg-[#101531] border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
          No records found.
        </div>
      ) : (
        filtered.map((item) => (
          <div key={item.id} className="bg-[#101531] border border-violet-500/20 rounded-2xl p-3.5 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-white">
                {item.user_name} <span className="text-slate-400 font-normal">({item.user_phone})</span>
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${type === 'deposit' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                {item.status}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-amber-300 text-sm">
                {item.display_amount} · {item.method}
                {item.currency === 'USD' ? ` (≈ ৳${formatBDT(item.bdt_value)})` : ''}
              </span>
              <span className="text-[10.5px] text-slate-500">{item.created_at}</span>
            </div>
            {(item.txid || item.target_address) && (
              <div className="text-[11px] text-slate-400 font-mono break-all">
                {item.txid ? `TxID: ${item.txid}` : `To: ${item.target_address}`}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  )
}

function UsersIpSection({ users = [] }) {
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()
  const filtered = !q
    ? users
    : users.filter((u) =>
        [u.name, u.phone, u.uid, u.last_ip, u.signup_ip, u.last_device]
          .some((f) => String(f || '').toLowerCase().includes(q))
      )

  const totalFilteredBDT = filtered.reduce((sum, item) => sum + Number(item.bdt_value || 0), 0)
  const totalAllBDT = items.reduce((sum, item) => sum + Number(item.bdt_value || 0), 0)

  return (
    <div className="space-y-2.5">
      {/* Total Money Summary Card */}
      <div
        className={`rounded-2xl p-4 border flex items-center justify-between gap-2 ${
          type === 'deposit'
            ? 'bg-emerald-950/50 border-emerald-500/35 text-emerald-100'
            : 'bg-rose-950/50 border-rose-500/35 text-rose-100'
        }`}
      >
        <div>
          <div className="text-[11px] font-semibold opacity-80">
            {type === 'deposit' ? 'Total Accepted Deposits' : 'Total Confirmed Withdraws'}
          </div>
          <div
            className={`text-[22px] font-extrabold leading-tight mt-0.5 ${
              type === 'deposit' ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            ৳{formatBDT(q ? totalFilteredBDT : totalAllBDT)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10.5px] opacity-75">Total Count</div>
          <div className="text-[18px] font-extrabold">{q ? `${filtered.length}/${items.length}` : items.length}</div>
        </div>
      </div>

      <SearchBox
        value={search}
        onChange={setSearch}
        placeholder="Search name, phone, IP address, device..."
        count={filtered.length}
        total={users.length}
      />
      {filtered.map((u) => (
        <div key={u.id} className="bg-[#101531] border border-violet-500/20 rounded-2xl p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white">
              {u.name} <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300">VIP{u.vip_level}</span>
            </span>
            <span className="font-extrabold text-emerald-400">৳{formatBDT(u.balance)}</span>
          </div>
          <div className="text-slate-400">{u.phone} · UID {u.uid}</div>
          <div className="bg-slate-900/90 rounded-lg px-2.5 py-2 space-y-1 font-mono text-[11px]">
            <div className="flex items-center gap-1.5 text-sky-300">
              <Globe className="w-3.5 h-3.5 shrink-0" />
              Last IP: <b>{u.last_ip}</b>
            </div>
            <div className="text-slate-400">Signup IP: {u.signup_ip}</div>
            <div className="text-slate-400">Device: {u.last_device}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

function LoginLogsSection({ logs = [] }) {
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()
  const filtered = !q
    ? logs
    : logs.filter((l) =>
        [l.role, l.name, l.identifier, l.ip, l.device, l.created_at]
          .some((f) => String(f || '').toLowerCase().includes(q))
      )

  const totalFilteredBDT = filtered.reduce((sum, item) => sum + Number(item.bdt_value || 0), 0)
  const totalAllBDT = items.reduce((sum, item) => sum + Number(item.bdt_value || 0), 0)

  return (
    <div className="space-y-2.5">
      {/* Total Money Summary Card */}
      <div
        className={`rounded-2xl p-4 border flex items-center justify-between gap-2 ${
          type === 'deposit'
            ? 'bg-emerald-950/50 border-emerald-500/35 text-emerald-100'
            : 'bg-rose-950/50 border-rose-500/35 text-rose-100'
        }`}
      >
        <div>
          <div className="text-[11px] font-semibold opacity-80">
            {type === 'deposit' ? 'Total Accepted Deposits' : 'Total Confirmed Withdraws'}
          </div>
          <div
            className={`text-[22px] font-extrabold leading-tight mt-0.5 ${
              type === 'deposit' ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            ৳{formatBDT(q ? totalFilteredBDT : totalAllBDT)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10.5px] opacity-75">Total Count</div>
          <div className="text-[18px] font-extrabold">{q ? `${filtered.length}/${items.length}` : items.length}</div>
        </div>
      </div>

      <SearchBox
        value={search}
        onChange={setSearch}
        placeholder="Search role (admin/user), IP, phone, device..."
        count={filtered.length}
        total={logs.length}
      />
      {filtered.length === 0 ? (
        <div className="bg-[#101531] border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
          No login logs yet.
        </div>
      ) : (
        filtered.map((l) => (
          <div key={l.id} className="bg-[#101531] border border-violet-500/20 rounded-2xl p-3 space-y-1 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  l.role === 'admin'
                    ? 'bg-amber-500/20 text-amber-300'
                    : l.role === 'register'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-sky-500/20 text-sky-300'
                }`}
              >
                {l.role}
              </span>
              <span className="text-[10.5px] text-slate-500">{l.created_at}</span>
            </div>
            <div className="font-bold text-white">
              {l.name} <span className="text-slate-400 font-normal">({l.identifier})</span>
            </div>
            <div className="text-[11px] font-mono text-sky-300">
              IP: {l.ip} · <span className="text-slate-400">{l.device}</span>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

function AnalyticsSection({ daily = [], clicks = [], summary }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-[#101531] border border-violet-500/20 rounded-xl p-2.5">
          <div className="text-[10px] text-slate-400">Today Visits</div>
          <div className="text-base font-extrabold text-sky-400">{summary.todayVisits}</div>
        </div>
        <div className="bg-[#101531] border border-violet-500/20 rounded-xl p-2.5">
          <div className="text-[10px] text-slate-400">Unique IPs</div>
          <div className="text-base font-extrabold text-emerald-400">{summary.todayUniqueIps}</div>
        </div>
        <div className="bg-[#101531] border border-violet-500/20 rounded-xl p-2.5">
          <div className="text-[10px] text-slate-400">Today Clicks</div>
          <div className="text-base font-extrabold text-amber-400">{summary.todayClicks}</div>
        </div>
      </div>

      {/* Daily Visit Breakdown */}
      <div className="bg-[#101531] border border-violet-500/20 rounded-2xl p-3.5 space-y-2">
        <div className="text-xs font-extrabold text-violet-300">Daily Visits (Last 30 Days)</div>
        {daily.length === 0 ? (
          <div className="text-xs text-slate-500 py-3 text-center">No visit data yet.</div>
        ) : (
          <div className="divide-y divide-slate-800 text-xs">
            {daily.map((d) => (
              <div key={d.date} className="py-2 flex items-center justify-between">
                <span className="font-mono text-slate-300">{d.date}</span>
                <span className="text-sky-300 font-bold">{d.visits} visits</span>
                <span className="text-emerald-300 font-semibold">{d.uniqueIps} IPs</span>
                <span className="text-amber-300 font-semibold">{d.clicks} clicks</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Clicked Elements */}
      <div className="bg-[#101531] border border-violet-500/20 rounded-2xl p-3.5 space-y-2">
        <div className="text-xs font-extrabold text-amber-300">Top Clicked Buttons / Sections</div>
        {clicks.length === 0 ? (
          <div className="text-xs text-slate-500 py-3 text-center">No click data yet.</div>
        ) : (
          <div className="space-y-1.5">
            {clicks.map((c) => (
              <div key={c.label} className="bg-slate-900/90 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-semibold text-white">{c.label}</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-extrabold shrink-0">
                  {c.count}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function AuditSection({ logs = [] }) {
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()
  const filtered = !q
    ? logs
    : logs.filter((l) =>
        [l.admin_username, l.action, l.target, l.details, l.created_at]
          .some((f) => String(f || '').toLowerCase().includes(q))
      )

  const totalFilteredBDT = filtered.reduce((sum, item) => sum + Number(item.bdt_value || 0), 0)
  const totalAllBDT = items.reduce((sum, item) => sum + Number(item.bdt_value || 0), 0)

  return (
    <div className="space-y-2.5">
      {/* Total Money Summary Card */}
      <div
        className={`rounded-2xl p-4 border flex items-center justify-between gap-2 ${
          type === 'deposit'
            ? 'bg-emerald-950/50 border-emerald-500/35 text-emerald-100'
            : 'bg-rose-950/50 border-rose-500/35 text-rose-100'
        }`}
      >
        <div>
          <div className="text-[11px] font-semibold opacity-80">
            {type === 'deposit' ? 'Total Accepted Deposits' : 'Total Confirmed Withdraws'}
          </div>
          <div
            className={`text-[22px] font-extrabold leading-tight mt-0.5 ${
              type === 'deposit' ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            ৳{formatBDT(q ? totalFilteredBDT : totalAllBDT)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10.5px] opacity-75">Total Count</div>
          <div className="text-[18px] font-extrabold">{q ? `${filtered.length}/${items.length}` : items.length}</div>
        </div>
      </div>

      <SearchBox
        value={search}
        onChange={setSearch}
        placeholder="Search admin audit logs..."
        count={filtered.length}
        total={logs.length}
      />
      {filtered.map((l) => (
        <div key={l.id} className="bg-[#101531] border border-violet-500/20 rounded-2xl p-3 space-y-1 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-extrabold">
              {l.action}
            </span>
            <span className="text-[10.5px] text-slate-500">{l.created_at}</span>
          </div>
          <div className="font-bold text-white">
            {l.admin_username} · <span className="text-slate-300 font-normal">{l.target}</span>
          </div>
          {l.details && <div className="text-[11px] text-slate-400 break-all">{l.details}</div>}
        </div>
      ))}
    </div>
  )
}

function AdvancedSettingsSection({ admin, settings = {}, onRefresh, showToast }) {
  const [form, setForm] = useState({ ...settings })
  const [saving, setSaving] = useState(false)
  const [credUser, setCredUser] = useState(admin?.username || 'superadmin')
  const [credPass, setCredPass] = useState('')
  const [savingSec, setSavingSec] = useState(false)

  useEffect(() => {
    setForm({ ...settings })
  }, [settings])

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) return showToast('Failed to save settings.', 'error')
      showToast('Advanced settings saved!')
      await onRefresh()
    } finally {
      setSaving(false)
    }
  }

  async function toggleDeviceLock(enable, lockIp = true) {
    setSavingSec(true)
    try {
      const res = await fetch('/api/super-admin/security', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: enable ? 'lock_device' : 'unlock_device', lockIp }),
      })
      const json = await res.json()
      if (!res.ok) return showToast(json.error || 'Failed to update lock.', 'error')
      showToast(enable ? 'Locked to your current device & IP!' : 'Device lock removed.')
      await onRefresh()
    } finally {
      setSavingSec(false)
    }
  }

  async function saveCreds(e) {
    e.preventDefault()
    setSavingSec(true)
    try {
      const res = await fetch('/api/super-admin/security', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_credentials', username: credUser, password: credPass }),
      })
      const json = await res.json()
      if (!res.ok) return showToast(json.error || 'Failed to update credentials.', 'error')
      setCredPass('')
      showToast('Super Admin ID & Password updated!')
      await onRefresh()
    } finally {
      setSavingSec(false)
    }
  }

  return (
    <div className="space-y-3">
      {/* Device & IP Lock */}
      <div className="bg-[#101531] border border-fuchsia-500/35 rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold text-fuchsia-300">Single Device &amp; IP Lock</div>
            <div className="text-[10.5px] text-slate-400 mt-0.5">
              Status:{' '}
              <b className={admin?.lockEnabled ? 'text-emerald-400' : 'text-amber-300'}>
                {admin?.lockEnabled ? 'LOCKED (Only Your Device)' : 'UNLOCKED'}
              </b>
            </div>
            {admin?.lockedIp && (
              <div className="text-[10.5px] font-mono text-sky-300 mt-0.5">Locked IP: {admin.lockedIp}</div>
            )}
            {admin?.currentIp && (
              <div className="text-[10.5px] font-mono text-slate-400">Your Current IP: {admin.currentIp}</div>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={savingSec}
            onClick={() => toggleDeviceLock(true, true)}
            className="h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold cursor-pointer disabled:opacity-60"
          >
            Lock Device + IP
          </button>
          <button
            type="button"
            disabled={savingSec}
            onClick={() => toggleDeviceLock(false, false)}
            className="h-9 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-[11px] font-extrabold cursor-pointer disabled:opacity-60"
          >
            Unlock
          </button>
        </div>
        <button
          type="button"
          disabled={savingSec}
          onClick={() => toggleDeviceLock(true, false)}
          className="w-full h-8 rounded-xl bg-violet-600/80 hover:bg-violet-600 text-white text-[11px] font-bold cursor-pointer disabled:opacity-60"
        >
          Lock to This Device Only (Allow IP Changes)
        </button>
      </div>

      {/* Super Admin ID & Password */}
      <form onSubmit={saveCreds} className="bg-[#101531] border border-violet-500/25 rounded-2xl p-4 space-y-2.5">
        <div className="text-xs font-extrabold text-amber-300">Super Admin ID &amp; Password</div>
        <div className="grid grid-cols-2 gap-2">
          <AdvField label="New Super Admin ID" value={credUser} onChange={setCredUser} />
          <AdvField label="New Password (min 6)" type="password" value={credPass} onChange={setCredPass} />
        </div>
        <button
          type="submit"
          disabled={savingSec}
          className="w-full h-9 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs cursor-pointer disabled:opacity-60"
        >
          {savingSec ? 'Saving...' : 'Update Super Admin Credentials'}
        </button>
      </form>

      <form onSubmit={save} className="bg-[#101531] border border-violet-500/25 rounded-2xl p-4 space-y-3">
      <div className="text-xs font-extrabold text-violet-300">Higher Advanced Website Controls</div>

      <div className="grid grid-cols-2 gap-2">
        <AdvField label="USDT to BDT Rate" type="number" value={form.usdt_rate || '127'} onChange={(v) => setForm({ ...form, usdt_rate: v })} />
        <AdvField label="Withdraw Fee (%)" type="number" value={form.withdraw_fee_percent || '15'} onChange={(v) => setForm({ ...form, withdraw_fee_percent: v })} />
        <AdvField label="Min Withdraw (BDT)" type="number" value={form.withdraw_min_bdt || '200'} onChange={(v) => setForm({ ...form, withdraw_min_bdt: v })} />
        <AdvField label="Min Withdraw (USDT)" type="number" value={form.withdraw_min_usdt || '10'} onChange={(v) => setForm({ ...form, withdraw_min_usdt: v })} />
        <AdvField label="Withdraw Start (24h)" type="number" value={form.withdraw_start_hour ?? '10'} onChange={(v) => setForm({ ...form, withdraw_start_hour: v })} />
        <AdvField label="Withdraw End (24h)" type="number" value={form.withdraw_end_hour ?? '17'} onChange={(v) => setForm({ ...form, withdraw_end_hour: v })} />
        <AdvField label="Reg Bonus Enabled (1/0)" value={form.reg_bonus_enabled ?? '0'} onChange={(v) => setForm({ ...form, reg_bonus_enabled: v })} />
        <AdvField label="Reg Bonus Amount (৳)" type="number" value={form.reg_bonus_amount ?? '0'} onChange={(v) => setForm({ ...form, reg_bonus_amount: v })} />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full h-10 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-extrabold text-xs cursor-pointer disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Save Advanced Settings'}
      </button>
    </form>
    </div>
  )
}

function AdvField({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="text-[10.5px] text-slate-400 block mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-9 px-2.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white outline-none focus:border-violet-500"
      />
    </div>
  )
}
