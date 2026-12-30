'use client'

import React, { useState, useEffect, useCallback } from 'react'
import {
  Shield,
  Users,
  ArrowDownCircle,
  ArrowUpCircle,
  Wallet,
  Settings,
  Layers,
  Lock,
  LogOut,
  RefreshCw,
  Plus,
  Trash2,
  Check,
  X,
  Edit3,
  Search,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Upload,
  Menu,
  ChevronRight,
  Gift,
  History,
} from 'lucide-react'
import Toast from './Toast'
import { formatBDT } from '@/lib/i18n'

const TABS = [
  { id: 'overview', label: 'Overview', icon: Shield },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'deposits', label: 'Deposits', icon: ArrowDownCircle },
  { id: 'withdrawals', label: 'Withdraws', icon: ArrowUpCircle },
  { id: 'payments', label: 'Payments', icon: Wallet },
  { id: 'gifts', label: 'Gifts', icon: Gift },
  { id: 'images', label: 'Images', icon: ImageIcon },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'content', label: 'Plans/FAQ', icon: Layers },
  { id: 'audit', label: 'Audit Logs', icon: History },
  { id: 'security', label: 'Security', icon: Lock },
]

export default function AdminPanelClient({ initialAdmin }) {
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

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/dashboard', { cache: 'no-store' })
      if (res.status === 401) {
        setAdmin(null)
        setData(null)
        return
      }
      const json = await res.json()
      setAdmin(json.admin)
      setData(json)
    } catch {
      showToast('Failed to load dashboard data.', 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    if (admin) loadDashboard()
  }, [admin, loadDashboard])

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    setAdmin(null)
    setData(null)
    showToast('Admin logged out.')
  }

  if (!admin) {
    return (
      <div className="min-h-dvh bg-[#0b1224] text-white flex flex-col justify-center px-5 py-10">
        <Toast toast={toast} onClose={() => setToast(null)} />
        <AdminLoginForm
          onSuccess={(adm) => {
            setAdmin(adm)
            showToast('Welcome to Admin Control Panel!')
          }}
          showToast={showToast}
        />
      </div>
    )
  }

  const activeTabObj = TABS.find((t) => t.id === tab) || TABS[0]
  const ActiveIcon = activeTabObj.icon
  const totalPending = (data?.stats?.pendingDeposits || 0) + (data?.stats?.pendingWithdrawals || 0)

  function selectTab(nextTab) {
    setTab(nextTab)
    setDrawerOpen(false)
  }

  return (
    <div className="min-h-dvh bg-[#0b1120] text-slate-100 flex flex-col pb-8 relative overflow-x-hidden">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Top Sticky App Bar */}
      <header className="sticky top-0 z-30 bg-[#0b1224]/95 backdrop-blur-md border-b border-slate-800/90 px-3 py-2.5 flex items-center justify-between gap-2 shadow-lg">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative w-9 h-9 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 flex items-center justify-center text-white active:scale-95 transition cursor-pointer shrink-0"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
            {totalPending > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9.5px] font-extrabold flex items-center justify-center shadow">
                {totalPending > 9 ? '9+' : totalPending}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#00b4ff] to-[#0055ff] flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(0,115,255,0.35)]">
              <ActiveIcon className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-[14.5px] font-extrabold leading-tight truncate text-white">
                {activeTabObj.label}
              </div>
              <div className="text-[10.5px] text-sky-300/85 truncate">
                EDP Admin · {admin.username}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={loadDashboard}
            className="w-9 h-9 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 flex items-center justify-center text-sky-400 active:scale-95 transition cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-9 h-9 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 flex items-center justify-center text-rose-400 active:scale-95 transition cursor-pointer"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Slide-out Mobile Navigation Drawer */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!drawerOpen}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
        />

        {/* Sliding Drawer Panel */}
        <aside
          className={`absolute top-0 left-0 bottom-0 w-[275px] max-w-[82vw] bg-gradient-to-b from-[#0b152d] via-[#0d1833] to-[#080f21] border-r border-sky-500/20 shadow-[8px_0_32px_rgba(0,0,0,0.55)] flex flex-col transition-transform duration-300 ease-out ${
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Drawer Header */}
          <div className="px-4 py-4 border-b border-slate-800/90 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00b8ff] to-[#0055ff] flex items-center justify-center shrink-0 shadow-[0_6px_16px_rgba(0,120,255,0.4)]">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-[14.5px] font-extrabold text-white leading-tight truncate">
                  EDP Hydropower
                </div>
                <div className="text-[11px] text-sky-400 font-semibold truncate">
                  Admin Panel · {admin.username}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Vertical Navigation List (Top to Bottom) */}
          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
            {TABS.map((item) => {
              const Icon = item.icon
              const active = tab === item.id
              const badgeCount =
                item.id === 'deposits'
                  ? data?.stats?.pendingDeposits || 0
                  : item.id === 'withdrawals'
                  ? data?.stats?.pendingWithdrawals || 0
                  : 0

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-left transition-all cursor-pointer relative ${
                    active
                      ? 'bg-gradient-to-r from-[#0b69ff] to-[#0099ff] text-white shadow-[0_6px_18px_rgba(11,105,255,0.35)]'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-800 text-sky-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[13.5px] font-bold flex-1 truncate">{item.label}</span>
                  {badgeCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        active ? 'bg-white text-[#0b69ff]' : 'bg-rose-500 text-white'
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                  <ChevronRight className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-500'}`} />
                </button>
              )
            })}
          </nav>

          {/* Drawer Footer */}
          <div className="p-3 border-t border-slate-800/90 space-y-2">
            <button
              type="button"
              onClick={() => {
                loadDashboard()
                setDrawerOpen(false)
              }}
              className="w-full h-10 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-sky-300 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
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

      {/* Tab Body */}
      <main className="p-3 space-y-3 flex-1">
        {!data ? (
          <div className="text-center py-12 text-slate-400 text-sm">Loading admin data...</div>
        ) : (
          <>
            {tab === 'overview' && <OverviewTab stats={data.stats} onJump={selectTab} />}
            {tab === 'users' && <UsersTab users={data.users} onRefresh={loadDashboard} showToast={showToast} />}
            {tab === 'deposits' && <DepositsTab deposits={data.deposits} onRefresh={loadDashboard} showToast={showToast} />}
            {tab === 'withdrawals' && <WithdrawalsTab withdrawals={data.withdrawals} onRefresh={loadDashboard} showToast={showToast} />}
            {tab === 'payments' && <PaymentsTab paymentMethods={data.paymentMethods} onRefresh={loadDashboard} showToast={showToast} />}
            {tab === 'gifts' && (
              <GiftsTab
                giftCodes={data.giftCodes}
                settings={data.settings || {}}
                onRefresh={loadDashboard}
                showToast={showToast}
              />
            )}
            {tab === 'images' && (
              <ImagesTab
                settings={data.settings}
                plans={data.plans}
                onRefresh={loadDashboard}
                showToast={showToast}
              />
            )}
            {tab === 'settings' && <SettingsTab settings={data.settings} onRefresh={loadDashboard} showToast={showToast} />}
            {tab === 'content' && (
              <ContentTab
                plans={data.plans}
                notices={data.notices}
                faqs={data.faqs || []}
                settings={data.settings || {}}
                onRefresh={loadDashboard}
                showToast={showToast}
              />
            )}
            {tab === 'audit' && <AuditLogsTab logs={data.auditLogs || []} />}
            {tab === 'security' && (
              <SecurityTab admin={data.admin} onRefresh={loadDashboard} showToast={showToast} />
            )}
          </>
        )}
      </main>
    </div>
  )
}

function AdminLoginForm({ onSuccess, showToast }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const json = await res.json()
      if (!res.ok) {
        showToast(json.error || 'Access denied.', 'error')
        return
      }
      onSuccess(json.admin)
    } catch {
      showToast('Network error.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl">
      <div className="flex flex-col items-center text-center mb-2">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00a8ff] to-[#0b69ff] flex items-center justify-center shadow-lg mb-3">
          <Lock className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-xl font-extrabold">Restricted Console</h1>
        <p className="text-xs text-slate-400 mt-1">Authorized administrators only</p>
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-400 block mb-1">Username</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="admin"
          className="w-full h-11 px-3.5 rounded-xl bg-slate-800 border border-slate-700 outline-none focus:border-sky-500 text-sm text-white"
          required
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-400 block mb-1">Password</label>
        <div className="flex items-center bg-slate-800 border border-slate-700 rounded-xl px-3.5 h-11 focus-within:border-sky-500">
          <input
            type={showPwd ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="flex-1 bg-transparent outline-none text-sm text-white"
            required
          />
          <button
            type="button"
            onClick={() => setShowPwd((v) => !v)}
            className="text-slate-400 cursor-pointer"
          >
            {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full h-11 rounded-xl bg-gradient-to-r from-[#0b69ff] to-[#00b4ff] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
      >
        {loading ? 'Verifying...' : 'Sign In'}
      </button>
    </form>
  )
}

function OverviewTab({ stats, onJump }) {
  const cards = [
    { label: 'Total Users', value: stats.totalUsers, color: 'text-sky-400', target: 'users' },
    { label: 'VIP Users', value: stats.vipUsers, color: 'text-emerald-400', target: 'users' },
    { label: 'Total Balance', value: `৳${formatBDT(stats.totalBalance)}`, color: 'text-amber-400', target: 'users' },
    { label: 'Pending Deposits', value: stats.pendingDeposits, color: 'text-yellow-400', target: 'deposits' },
    { label: 'Pending Withdraws', value: stats.pendingWithdrawals, color: 'text-rose-400', target: 'withdrawals' },
    { label: 'Active Pay Accounts', value: stats.activePayments, color: 'text-cyan-400', target: 'payments' },
  ]
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => onJump(c.target)}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 text-left hover:border-slate-700 cursor-pointer"
          >
            <div className="text-[11px] font-semibold text-slate-400">{c.label}</div>
            <div className={`text-xl font-extrabold mt-1 ${c.color}`}>{c.value}</div>
          </button>
        ))}
      </div>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 text-xs text-slate-400 leading-relaxed">
        Use the top tabs to edit any user&apos;s balance/passwords, approve deposits or withdrawals, add 3–4+ bKash/Nagad/USDT receiving numbers, update Customer Service links, change VIP plans, and update admin credentials.
      </div>
    </div>
  )
}

function SearchBar({ value, onChange, placeholder, count, total }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <div className="flex-1 flex items-center gap-2 bg-slate-900 border border-slate-700/80 focus-within:border-[#0b69ff] rounded-xl px-3 h-10 transition-colors">
          <Search className="w-4 h-4 text-sky-400 shrink-0" />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="flex-1 bg-transparent outline-none text-xs text-white placeholder:text-slate-500 min-w-0"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="w-5 h-5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => onChange(value.trim())}
          className="h-10 px-3.5 rounded-xl bg-[#0b69ff] hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition"
        >
          <Search className="w-3.5 h-3.5" />
          Search
        </button>
      </div>
      {value.trim() && (
        <div className="text-[11px] text-slate-400 px-1">
          Showing <b className="text-sky-400">{count}</b> of {total} results
        </div>
      )}
    </div>
  )
}

function UsersTab({ users, onRefresh, showToast }) {
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)

  const q = search.trim().toLowerCase()
  const filtered = !q
    ? users
    : users.filter((u) =>
        [u.name, u.phone, u.uid, u.wallet_type, u.wallet_address, u.refer_code, `vip${u.vip_level}`]
          .some((field) => String(field || '').toLowerCase().includes(q))
      )

  return (
    <div className="space-y-3">
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search name, phone, UID, wallet..."
        count={filtered.length}
        total={users.length}
      />

      {filtered.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
          No users found for &quot;{search}&quot;
        </div>
      ) : filtered.map((u) => (
        <div key={u.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-1.5">
                {u.name}
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">
                  VIP{u.vip_level}
                </span>
              </div>
              <div className="text-[11.5px] text-slate-400">
                {u.phone} · UID {u.uid}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Wallet: {u.wallet_type ? `${u.wallet_type} (${u.wallet_address})` : 'Not bound'}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setEditing(u)}
              className="px-2.5 py-1.5 rounded-lg bg-[#0b69ff] text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-[11px]">
            <div>
              <div className="text-slate-500">Balance</div>
              <div className="font-bold text-emerald-400">৳{formatBDT(u.balance)}</div>
            </div>
            <div>
              <div className="text-slate-500">Recharge</div>
              <div className="font-bold text-sky-400">৳{formatBDT(u.recharge_total)}</div>
            </div>
            <div>
              <div className="text-slate-500">Total Income</div>
              <div className="font-bold text-amber-400">৳{formatBDT(u.total_income)}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-[11px]">
            <div className="bg-slate-800/70 rounded-xl px-2.5 py-2 flex items-center justify-between gap-2">
              <span className="text-slate-400 font-semibold">মোট রেফার</span>
              <span className="font-extrabold text-sky-400 text-[13px]">{u.l1_refer_count || 0} জন</span>
            </div>
            <div className="bg-emerald-950/50 border border-emerald-500/25 rounded-xl px-2.5 py-2 flex items-center justify-between gap-2">
              <span className="text-emerald-200/90 font-semibold">L1 VIP (Deposit)</span>
              <span className="font-extrabold text-emerald-400 text-[13px]">{u.l1_vip_count || 0} জন</span>
            </div>
          </div>
        </div>
      ))}

      {editing && (
        <EditUserModal
          user={editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null)
            await onRefresh()
          }}
          showToast={showToast}
        />
      )}
    </div>
  )
}

function EditUserModal({ user, onClose, onSaved, showToast }) {
  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone,
    vip_level: user.vip_level,
    balance: user.balance,
    recharge_total: user.recharge_total,
    total_income: user.total_income,
    today_income: user.today_income,
    newLoginPassword: '',
    newWithdrawPassword: '',
    wallet_type: user.wallet_type || '',
    wallet_address: user.wallet_address || '',
    clearWallet: false,
  })
  const [saving, setSaving] = useState(false)

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, ...form }),
      })
      const json = await res.json()
      if (!res.ok) {
        showToast(json.error || 'Failed to save user.', 'error')
        return
      }
      showToast('User updated successfully!')
      await onSaved()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-3" onClick={onClose}>
      <form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[400px] max-h-[88dvh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl p-4 space-y-3"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-sm font-extrabold">Edit User: {user.name}</h3>
          <button type="button" onClick={onClose} className="text-slate-400 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        <Field label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
        <Field label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
        <div className="grid grid-cols-2 gap-2">
          <Field label="VIP Level (0 = Free)" type="number" value={form.vip_level} onChange={(v) => setForm({ ...form, vip_level: v })} />
          <Field label="Balance (৳)" type="number" step="0.01" value={form.balance} onChange={(v) => setForm({ ...form, balance: v })} />
          <Field label="Recharge Total" type="number" step="0.01" value={form.recharge_total} onChange={(v) => setForm({ ...form, recharge_total: v })} />
          <Field label="Total Income" type="number" step="0.01" value={form.total_income} onChange={(v) => setForm({ ...form, total_income: v })} />
        </div>
        <Field label="Today Income" type="number" step="0.01" value={form.today_income} onChange={(v) => setForm({ ...form, today_income: v })} />

        <div className="pt-2 border-t border-slate-800 space-y-2">
          <div className="text-[11px] font-bold text-amber-400">Reset Passwords (leave blank to keep)</div>
          <Field label="New Login Password" value={form.newLoginPassword} onChange={(v) => setForm({ ...form, newLoginPassword: v })} placeholder="e.g. 123456" />
          <Field label="New Withdrawal Password" value={form.newWithdrawPassword} onChange={(v) => setForm({ ...form, newWithdrawPassword: v })} placeholder="e.g. 123456" />
        </div>

        <div className="pt-2 border-t border-slate-800 space-y-2">
          <div className="text-[11px] font-bold text-sky-400">Bound E-Wallet</div>
          <Field label="Wallet Type (Nagad / bKash / USDT)" value={form.wallet_type} onChange={(v) => setForm({ ...form, wallet_type: v })} />
          <Field label="Wallet Number / Address" value={form.wallet_address} onChange={(v) => setForm({ ...form, wallet_address: v })} />
          <label className="flex items-center gap-2 text-xs text-rose-400">
            <input type="checkbox" checked={form.clearWallet} onChange={(e) => setForm({ ...form, clearWallet: e.target.checked })} />
            Clear / unbind user wallet
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full h-10 rounded-xl bg-[#0b69ff] text-white font-bold text-xs cursor-pointer disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  )
}

function DepositsTab({ deposits, onRefresh, showToast }) {
  const [search, setSearch] = useState('')

  const q = search.trim().toLowerCase()
  const filtered = !q
    ? deposits
    : deposits.filter((d) =>
        [
          d.id,
          d.user_name,
          d.user_phone,
          d.display_amount,
          d.amount,
          d.method,
          d.channel,
          d.txid,
          d.target_account,
          d.status,
          d.created_at,
        ].some((field) => String(field || '').toLowerCase().includes(q))
      )

  async function act(id, status) {
    const res = await fetch('/api/admin/deposits', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    const json = await res.json()
    if (!res.ok) return showToast(json.error || 'Action failed.', 'error')
    showToast(`Deposit #${id} marked ${status}!`)
    await onRefresh()
  }

  return (
    <div className="space-y-2.5">
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search name, phone, TxID, method, status..."
        count={filtered.length}
        total={deposits.length}
      />

      {filtered.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
          No deposits found for &quot;{search}&quot;
        </div>
      ) : filtered.map((d) => (
        <div key={d.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">
              {d.user_name} <span className="text-slate-400">({d.user_phone})</span>
            </span>
            <StatusBadge status={d.status} />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-amber-400 font-extrabold text-sm">{d.display_amount} · {d.method}</span>
            <span className="text-slate-500">{d.created_at}</span>
          </div>
          {(d.txid || d.target_account || d.proof_image) && (
            <div className="text-[11px] text-slate-400 bg-slate-800/70 rounded-lg px-2.5 py-1.5 font-mono break-all space-y-1.5">
              {d.txid && <div>TxID: <span className="text-sky-300">{d.txid}</span></div>}
              {d.target_account && <div>To: <span className="text-slate-300">{d.target_account}</span></div>}
              {d.proof_image && (
                <a href={d.proof_image} target="_blank" rel="noreferrer" className="block">
                  <img
                    src={d.proof_image}
                    alt="USDT payment proof"
                    className="w-full max-h-[140px] object-contain rounded-lg border border-slate-700 bg-slate-900"
                  />
                  <span className="text-[10px] text-sky-400 underline inline-block mt-1">Open full screenshot</span>
                </a>
              )}
            </div>
          )}
          {d.status === 'Pending' && (
            <div className="grid grid-cols-2 gap-2 pt-1.5">
              <button
                type="button"
                onClick={() => act(d.id, 'Success')}
                className="h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Approve &amp; Credit
              </button>
              <button
                type="button"
                onClick={() => act(d.id, 'Rejected')}
                className="h-8 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Reject
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function WithdrawalsTab({ withdrawals, onRefresh, showToast }) {
  const [search, setSearch] = useState('')

  const q = search.trim().toLowerCase()
  const filtered = !q
    ? withdrawals
    : withdrawals.filter((w) =>
        [
          w.id,
          w.user_name,
          w.user_phone,
          w.display_amount,
          w.amount,
          w.net_amount,
          w.method,
          w.target_address,
          w.status,
          w.created_at,
        ].some((field) => String(field || '').toLowerCase().includes(q))
      )

  async function act(id, status) {
    const res = await fetch('/api/admin/withdrawals', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    const json = await res.json()
    if (!res.ok) return showToast(json.error || 'Action failed.', 'error')
    showToast(`Withdrawal #${id} marked ${status}!`)
    await onRefresh()
  }

  return (
    <div className="space-y-2.5">
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search name, phone, wallet, method, status..."
        count={filtered.length}
        total={withdrawals.length}
      />

      {filtered.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
          No withdrawals found for &quot;{search}&quot;
        </div>
      ) : filtered.map((w) => (
        <div key={w.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">
              {w.user_name} <span className="text-slate-400">({w.user_phone})</span>
            </span>
            <StatusBadge status={w.status} />
          </div>
          <div className="text-xs text-slate-300 flex items-center justify-between">
            <span className="text-amber-400 font-extrabold text-sm">{w.display_amount} · {w.method}</span>
            <span className="text-slate-400">Net: {w.net_amount}</span>
          </div>
          <div className="text-[11px] text-slate-500">To: {w.target_address || 'N/A'} · {w.created_at}</div>
          {w.status === 'Pending' && (
            <div className="grid grid-cols-2 gap-2 pt-1.5">
              <button
                type="button"
                onClick={() => act(w.id, 'Completed')}
                className="h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Complete
              </button>
              <button
                type="button"
                onClick={() => act(w.id, 'Rejected')}
                className="h-8 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Reject &amp; Refund
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function PaymentsTab({ paymentMethods, onRefresh, showToast }) {
  const [form, setForm] = useState({
    method: 'bKash',
    label: '',
    account_value: '',
    channel: 'sendmoney',
    max_limit: '25000',
  })
  const [adding, setAdding] = useState(false)

  async function addPayment(e) {
    e.preventDefault()
    setAdding(true)
    try {
      const res = await fetch('/api/admin/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, max_limit: Number(form.max_limit || 0), is_active: 1 }),
      })
      const json = await res.json()
      if (!res.ok) return showToast(json.error || 'Failed to add.', 'error')
      showToast('Payment number/address added!')
      setForm({ method: form.method, label: '', account_value: '', channel: form.channel, max_limit: form.method === 'USDT' ? '0' : '25000' })
      await onRefresh()
    } finally {
      setAdding(false)
    }
  }

  async function resetUsage(p) {
    await fetch('/api/admin/payments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...p, resetUsed: true }),
    })
    showToast(`${p.label} usage reset to ৳0!`)
    await onRefresh()
  }

  async function toggleActive(p) {
    await fetch('/api/admin/payments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...p, is_active: Number(p.is_active) === 1 ? 0 : 1 }),
    })
    showToast('Payment status updated!')
    await onRefresh()
  }

  async function remove(id) {
    await fetch(`/api/admin/payments?id=${id}`, { method: 'DELETE' })
    showToast('Payment account removed.')
    await onRefresh()
  }

  return (
    <div className="space-y-3">
      <form onSubmit={addPayment} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
        <div className="text-xs font-extrabold text-sky-400 flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add bKash / Nagad / USDT Account (Add 3–4+ per method)
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Method</label>
            <select
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value, channel: e.target.value === 'USDT' ? 'TRC20' : 'sendmoney' })}
              className="w-full h-9 px-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
            >
              <option value="Nagad">Nagad</option>
              <option value="bKash">bKash</option>
              <option value="USDT">USDT</option>
            </select>
          </div>
          <Field label="Channel / Network" value={form.channel} onChange={(v) => setForm({ ...form, channel: v })} placeholder="sendmoney / TRC20" />
        </div>
        <Field label="Label (e.g. bKash Agent 3)" value={form.label} onChange={(v) => setForm({ ...form, label: v })} required />
        <Field label="Number or USDT Wallet Address" value={form.account_value} onChange={(v) => setForm({ ...form, account_value: v })} required />
        <Field
          label="Deposit Max Limit (৳) — 0 = Unlimited (auto-switches to next number when full)"
          type="number"
          value={form.max_limit}
          onChange={(v) => setForm({ ...form, max_limit: v })}
        />
        <button
          type="submit"
          disabled={adding}
          className="w-full h-9 rounded-lg bg-[#0b69ff] text-white font-bold text-xs cursor-pointer"
        >
          {adding ? 'Adding...' : 'Add Payment Account'}
        </button>
      </form>

      <div className="space-y-2">
        {paymentMethods.map((p) => {
          const maxLim = Number(p.max_limit || 0)
          const used = Number(p.used_amount || 0)
          const isFull = maxLim > 0 && used >= maxLim
          const pct = maxLim > 0 ? Math.min(100, Math.round((used / maxLim) * 100)) : 0
          return (
            <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-400 text-[10px]">{p.method}</span>
                    <span className="truncate">{p.label}</span>
                    {isFull && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9.5px] font-extrabold">
                        LIMIT FULL
                      </span>
                    )}
                  </div>
                  <div className="text-[11.5px] text-amber-300 font-mono break-all mt-0.5">{p.account_value}</div>
                  <div className="text-[10.5px] text-slate-500">Channel: {p.channel}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleActive(p)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                      Number(p.is_active) === 1 ? 'bg-emerald-600/30 text-emerald-300' : 'bg-slate-700 text-slate-400'
                    }`}
                  >
                    {Number(p.is_active) === 1 ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(p.id)}
                    className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {maxLim > 0 && (
                <div className="space-y-1 pt-1 border-t border-slate-800">
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="text-slate-400">
                      Used: <b className="text-white">৳{used.toLocaleString()}</b> / ৳{maxLim.toLocaleString()} ({pct}%)
                    </span>
                    <button
                      type="button"
                      onClick={() => resetUsage(p)}
                      className="text-sky-400 hover:underline font-bold cursor-pointer"
                    >
                      Reset Used
                    </button>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isFull ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ImagesTab({ settings, plans, onRefresh, showToast }) {
  const [uploadingKey, setUploadingKey] = useState(null)

  const siteImages = [
    { key: 'img_login_hero', label: 'Login Hero Banner', fallback: '/images/hero-edp-auth.jpg' },
    { key: 'img_register_hero', label: 'Register Hero Banner', fallback: '/images/hero-edp-register.jpg' },
    { key: 'img_home_hero', label: 'Home Hero Banner', fallback: '/images/hero-edp-dark.jpg' },
    { key: 'img_start_power', label: 'Start Power Banner', fallback: '/images/start-power.jpg' },
    { key: 'img_account_bg', label: 'Account Page Banner', fallback: '/images/account-bg.jpg' },
    { key: 'img_cat_solar', label: 'Category: Solar Energy', fallback: '/images/cat-solar.jpg' },
    { key: 'img_cat_wind', label: 'Category: Wind Power', fallback: '/images/cat-wind.jpg' },
    { key: 'img_cat_clean', label: 'Category: Clean Energy', fallback: '/images/cat-clean.jpg' },
    { key: 'img_cat_green', label: 'Category: Green Future', fallback: '/images/cat-green.jpg' },
    { key: 'img_cat_renewable', label: 'Category: Renewable Energy', fallback: '/images/cat-renewable.jpg' },
    { key: 'img_cat_sustainable', label: 'Category: Sustainable World', fallback: '/images/cat-sustainable.jpg' },
    { key: 'img_about_grid_1', label: 'About Us: Top Photo 1', fallback: '/images/hero-home.jpg' },
    { key: 'img_about_grid_2', label: 'About Us: Top Photo 2', fallback: '/images/hero-edp-dark.jpg' },
    { key: 'img_about_grid_3', label: 'About Us: Top Photo 3', fallback: '/images/start-power.jpg' },
    { key: 'img_about_grid_4', label: 'About Us: Top Photo 4', fallback: '/images/hero-edp-auth.jpg' },
    { key: 'img_about_history', label: 'About Us: History Banner', fallback: '/images/account-bg.jpg' },
    { key: 'img_about_wind', label: 'About Us: Wind Power', fallback: '/images/cat-wind.jpg' },
    { key: 'img_about_solar', label: 'About Us: Solar Energy', fallback: '/images/cat-solar.jpg' },
    { key: 'img_about_hydro', label: 'About Us: Hydropower', fallback: '/images/hero-home.jpg' },
    { key: 'img_about_dist', label: 'About Us: Power Distribution', fallback: '/images/cat-sustainable.jpg' },
  ]

  async function uploadFile(file) {
    const fd = new FormData()
    fd.append('file', file)
    const up = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const json = await up.json()
    if (!up.ok) throw new Error(json.error || 'Upload failed')
    return json.url
  }

  async function handleSiteImage(key, file) {
    if (!file) return
    setUploadingKey(key)
    try {
      const url = await uploadFile(file)
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: url }),
      })
      if (!res.ok) throw new Error('Failed to save image URL')
      showToast('Image updated via Cloudinary!')
      await onRefresh()
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'error')
    } finally {
      setUploadingKey(null)
    }
  }

  async function handlePlanImage(plan, file) {
    if (!file) return
    const key = `plan_${plan.id}`
    setUploadingKey(key)
    try {
      const url = await uploadFile(file)
      const res = await fetch('/api/admin/equipment', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...plan, image: url }),
      })
      if (!res.ok) throw new Error('Failed to save plan image')
      showToast(`${plan.name} image updated!`)
      await onRefresh()
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'error')
    } finally {
      setUploadingKey(null)
    }
  }

  const showCats = String(settings.show_home_categories ?? '1') !== '0'

  async function toggleCategories() {
    const nextVal = showCats ? '0' : '1'
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ show_home_categories: nextVal }),
      })
      if (!res.ok) throw new Error('Failed to update visibility')
      showToast(nextVal === '1' ? 'Home energy cards are now VISIBLE!' : 'Home energy cards are now HIDDEN!')
      await onRefresh()
    } catch (err) {
      showToast(err.message || 'Update failed.', 'error')
    }
  }

  return (
    <div className="space-y-3">
      {/* Hide / Unhide Home Energy Category Cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold text-white">Home Energy Category Cards</div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Solar, Wind, Green Energy, Green Future, Renewable, Sustainable
          </div>
        </div>
        <button
          type="button"
          onClick={toggleCategories}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors ${
            showCats
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
              : 'bg-rose-600 hover:bg-rose-500 text-white'
          }`}
        >
          {showCats ? 'VISIBLE' : 'HIDDEN'}
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 text-xs text-slate-400">
        All uploaded images are stored on <b className="text-sky-400">Cloudinary</b> and saved to MongoDB. User profile avatars can only be changed by each user from their own Account screen.
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
        <div className="text-xs font-extrabold text-sky-400">Website Banners &amp; Categories</div>
        {siteImages.map((item) => (
          <div key={item.key} className="bg-slate-800/70 rounded-xl p-2.5 flex items-center gap-3">
            <img
              src={settings[item.key] || item.fallback}
              alt={item.label}
              className="w-16 h-11 rounded-lg object-cover shrink-0 bg-slate-700"
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">{item.label}</div>
              <div className="text-[10px] text-slate-400 truncate mt-0.5">
                {settings[item.key] || item.fallback}
              </div>
            </div>
            <label className="px-2.5 py-1.5 rounded-lg bg-[#0b69ff] hover:bg-blue-500 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              {uploadingKey === item.key ? '...' : 'Change'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingKey === item.key}
                onChange={(e) => {
                  handleSiteImage(item.key, e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </label>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
        <div className="text-xs font-extrabold text-emerald-400">VIP Equipment Images</div>
        {[...plans]
          .sort((a, b) => Number(a.level || 0) - Number(b.level || 0))
          .map((plan) => {
          const key = `plan_${plan.id}`
          return (
            <div key={plan.id} className="bg-slate-800/70 rounded-xl p-2.5 flex items-center gap-3">
              <img
                src={plan.image}
                alt={plan.name}
                className="w-16 h-11 rounded-lg object-cover shrink-0 bg-slate-700"
              />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-white">{plan.name}</div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">{plan.image}</div>
              </div>
              <label className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploadingKey === key ? '...' : 'Change'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingKey === key}
                  onChange={(e) => {
                    handlePlanImage(plan, e.target.files?.[0])
                    e.target.value = ''
                  }}
                />
              </label>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function SettingsTab({ settings, onRefresh, showToast }) {
  const [form, setForm] = useState({ ...settings })
  const [saving, setSaving] = useState(false)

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
      showToast('Customer Service & Site Settings saved!')
      await onRefresh()
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-3">
      <div className="text-xs font-extrabold text-sky-400">Customer Service &amp; Global Settings</div>
      <Field label="1. WA Customer Service (Number or URL)" value={form.whatsapp_support || ''} onChange={(v) => setForm({ ...form, whatsapp_support: v })} />
      <Field label="2. Telegram Official Group (URL or @group)" value={form.telegram_group || ''} onChange={(v) => setForm({ ...form, telegram_group: v })} />
      <Field label="3. Telegram Official Channel (URL or @channel)" value={form.telegram_support || ''} onChange={(v) => setForm({ ...form, telegram_support: v })} />
      <div>
        <label className="text-[11px] text-slate-400 block mb-1">Support Note</label>
        <textarea
          rows={2}
          value={form.support_note || ''}
          onChange={(e) => setForm({ ...form, support_note: e.target.value })}
          className="w-full p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white outline-none focus:border-sky-500"
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="USDT to BDT Rate" type="number" value={form.usdt_rate || '127'} onChange={(v) => setForm({ ...form, usdt_rate: v })} />
        <Field label="Withdraw Fee (%)" type="number" value={form.withdraw_fee_percent || '15'} onChange={(v) => setForm({ ...form, withdraw_fee_percent: v })} />
        <Field label="Min Withdraw (BDT)" type="number" value={form.withdraw_min_bdt || '200'} onChange={(v) => setForm({ ...form, withdraw_min_bdt: v })} />
        <Field label="Min Withdraw (USDT)" type="number" value={form.withdraw_min_usdt || '10'} onChange={(v) => setForm({ ...form, withdraw_min_usdt: v })} />
      </div>
      <Field label="Withdraw Hours Text" value={form.withdraw_hours || ''} onChange={(v) => setForm({ ...form, withdraw_hours: v })} />

      <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold text-sky-300">Withdraw Time Limit (উত্তোলন সময়সীমা)</div>
            <div className="text-[10.5px] text-slate-400">ON রাখলে শুধু নির্ধারিত বাংলাদেশ সময়ে উত্তোলন করা যাবে</div>
          </div>
          <button
            type="button"
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                withdraw_time_enabled: String(prev.withdraw_time_enabled ?? '1') === '1' ? '0' : '1',
              }))
            }
            className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer shrink-0 ${
              String(form.withdraw_time_enabled ?? '1') === '1'
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-600/80 text-white'
            }`}
          >
            {String(form.withdraw_time_enabled ?? '1') === '1' ? 'ON' : 'OFF'}
          </button>
        </div>
        {String(form.withdraw_time_enabled ?? '1') === '1' && (
          <div className="space-y-1.5">
            <div className="grid grid-cols-2 gap-2">
              <Field
                label="Start Hour (24h, e.g. 10)"
                type="number"
                value={form.withdraw_start_hour ?? '10'}
                onChange={(v) => setForm({ ...form, withdraw_start_hour: v })}
              />
              <Field
                label="End Hour (24h, e.g. 17)"
                type="number"
                value={form.withdraw_end_hour ?? '17'}
                onChange={(v) => setForm({ ...form, withdraw_end_hour: v })}
              />
            </div>
            <div className="text-[10px] text-slate-400">
              Bangladesh Time (BST): <b className="text-amber-300">10</b> = 10:00 AM, <b className="text-amber-300">17</b> = 5:00 PM
            </div>
          </div>
        )}
      </div>

      <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold text-amber-300">Registration Bonus (নতুন একাউন্ট বোনাস)</div>
            <div className="text-[10.5px] text-slate-400">OFF রাখলে নতুন রেজিস্ট্রেশনে কোনো টাকা যোগ হবে না</div>
          </div>
          <button
            type="button"
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                reg_bonus_enabled: String(prev.reg_bonus_enabled ?? '0') === '1' ? '0' : '1',
              }))
            }
            className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer shrink-0 ${
              String(form.reg_bonus_enabled ?? '0') === '1'
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-600/80 text-white'
            }`}
          >
            {String(form.reg_bonus_enabled ?? '0') === '1' ? 'ON' : 'OFF'}
          </button>
        </div>
        {String(form.reg_bonus_enabled ?? '0') === '1' && (
          <Field
            label="Bonus Amount (৳)"
            type="number"
            value={form.reg_bonus_amount ?? '0'}
            onChange={(v) => setForm({ ...form, reg_bonus_amount: v })}
          />
        )}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
      >
        {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </form>
  )
}

function AuditLogsTab({ logs = [] }) {
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()
  const filtered = !q
    ? logs
    : logs.filter((l) =>
        [l.admin_username, l.action, l.target, l.details, l.created_at].some((f) =>
          String(f || '').toLowerCase().includes(q)
        )
      )

  function badgeClass(action = '') {
    const a = String(action).toUpperCase()
    if (a.includes('APPROVED') || a.includes('COMPLETED')) {
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    }
    if (a.includes('REJECTED') || a.includes('DELETED')) {
      return 'bg-rose-500/20 text-rose-300 border-rose-500/30'
    }
    if (a.includes('LOGIN') || a.includes('SECURITY')) {
      return 'bg-amber-500/20 text-amber-300 border-amber-500/30'
    }
    return 'bg-sky-500/20 text-sky-300 border-sky-500/30'
  }

  return (
    <div className="space-y-3">
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search admin, action, deposit, user, date..."
        count={filtered.length}
        total={logs.length}
      />

      {filtered.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
          No audit logs found.
        </div>
      ) : (
        filtered.map((log) => (
          <div key={log.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${badgeClass(log.action)}`}>
                {log.action}
              </span>
              <span className="text-[10.5px] text-slate-500">{log.created_at}</span>
            </div>
            <div className="text-xs font-bold text-white">
              Admin: <span className="text-sky-300">{log.admin_username}</span>
              {log.target ? <span className="text-slate-300 font-semibold"> · {log.target}</span> : null}
            </div>
            {log.details && (
              <div className="text-[11px] text-slate-400 bg-slate-800/70 rounded-lg px-2.5 py-1.5 break-all">
                {log.details}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  )
}

function GiftsTab({ giftCodes = [], settings = {}, onRefresh, showToast }) {
  const [giftForm, setGiftForm] = useState({ code: '', amount: '', max_claims: '10', description: '' })
  const [giftHintEnabled, setGiftHintEnabled] = useState(String(settings.gift_hint_enabled ?? '0') === '1')
  const [giftHintText, setGiftHintText] = useState(settings.gift_hint_text || '')
  const [savingGiftHint, setSavingGiftHint] = useState(false)

  useEffect(() => {
    setGiftHintEnabled(String(settings.gift_hint_enabled ?? '0') === '1')
    setGiftHintText(settings.gift_hint_text || '')
  }, [settings.gift_hint_enabled, settings.gift_hint_text])

  async function saveGiftHint() {
    setSavingGiftHint(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gift_hint_enabled: giftHintEnabled ? '1' : '0',
          gift_hint_text: giftHintText.trim(),
        }),
      })
      if (!res.ok) return showToast('Failed to save gift hint.', 'error')
      showToast('Gift popup message saved!')
      await onRefresh()
    } finally {
      setSavingGiftHint(false)
    }
  }

  async function addGift(e) {
    e.preventDefault()
    const res = await fetch('/api/admin/gifts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(giftForm),
    })
    if (res.ok) {
      showToast('Gift code saved!')
      setGiftForm({ code: '', amount: '', max_claims: '10', description: '' })
      await onRefresh()
    } else {
      const json = await res.json().catch(() => ({}))
      showToast(json.error || 'Failed to save gift code.', 'error')
    }
  }

  return (
    <div className="space-y-3">
      {/* Popup Hint Message Control */}
      <div className="bg-slate-900 border border-pink-500/30 rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold text-pink-300">Gift Popup Notice Text</div>
            <div className="text-[10.5px] text-slate-400">OFF রাখলে কোনো ডেমো কোড বা মেসেজ দেখাবে না</div>
          </div>
          <button
            type="button"
            onClick={() => setGiftHintEnabled((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer shrink-0 ${
              giftHintEnabled ? 'bg-emerald-600 text-white' : 'bg-rose-600/80 text-white'
            }`}
          >
            {giftHintEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
        {giftHintEnabled && (
          <Field
            label="Message Text"
            value={giftHintText}
            onChange={setGiftHintText}
            placeholder="e.g. Join our Telegram for today's gift code!"
          />
        )}
        <button
          type="button"
          onClick={saveGiftHint}
          disabled={savingGiftHint}
          className="w-full h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
        >
          {savingGiftHint ? 'Saving...' : 'Save Popup Message'}
        </button>
      </div>

      {/* Create Dynamic Gift Code */}
      <form onSubmit={addGift} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
        <div className="text-xs font-extrabold text-pink-400">Create Dynamic Gift Code</div>
        <div className="grid grid-cols-3 gap-2">
          <Field label="Code" value={giftForm.code} onChange={(v) => setGiftForm({ ...giftForm, code: v })} placeholder="EDP100" required />
          <Field label="Max ৳" type="number" value={giftForm.amount} onChange={(v) => setGiftForm({ ...giftForm, amount: v })} placeholder="100" required />
          <Field label="কতজন পাবে" type="number" value={giftForm.max_claims} onChange={(v) => setGiftForm({ ...giftForm, max_claims: v })} placeholder="10" required />
        </div>
        <div className="text-[10.5px] text-slate-400">
          প্রতিটি ইউজার <b className="text-amber-300">৳1</b> থেকে <b className="text-amber-300">Max ৳</b>-এর মধ্যে র‍্যান্ডম টাকা পাবে (কখনো Max এর বেশি পাবে না)।
        </div>
        <Field label="Description" value={giftForm.description} onChange={(v) => setGiftForm({ ...giftForm, description: v })} />
        <button type="submit" className="w-full h-9 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold cursor-pointer">
          Save Gift Code
        </button>
      </form>

      {/* Active Gift Codes List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2">
        <div className="text-xs font-extrabold text-slate-200">Active Gift Codes ({giftCodes.length})</div>
        {giftCodes.length === 0 ? (
          <div className="text-center py-4 text-xs text-slate-500">No gift codes yet.</div>
        ) : (
          giftCodes.map((g) => {
            const maxAmt = g.max_amount || g.amount
            const maxUsers = Number(g.max_claims || 0)
            const claimed = Number(g.claimed_count || 0)
            const isDone = maxUsers > 0 && claimed >= maxUsers
            return (
              <div key={g.code} className="bg-slate-800 rounded-xl p-3 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div>
                    <b className="text-pink-300">{g.code}</b> — Max <b>৳{maxAmt}</b>
                    {isDone && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9.5px] font-bold">
                        শেষ
                      </span>
                    )}
                  </div>
                  <div className="text-[10.5px] text-slate-400 mt-0.5">
                    Claimed: <b className="text-sky-300">{claimed}</b> / {maxUsers > 0 ? maxUsers : '∞'} জন
                    {g.description ? ` · ${g.description}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/gifts?code=${g.code}`, { method: 'DELETE' })
                    showToast('Gift code deleted.')
                    await onRefresh()
                  }}
                  className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

function ContentTab({ plans, notices, faqs = [], settings = {}, onRefresh, showToast }) {
  const [noticeForm, setNoticeForm] = useState({ title: '', body: '' })
  const [faqForm, setFaqForm] = useState({ question: '', answer: '' })
  const [newPlan, setNewPlan] = useState({
    level: '',
    name: '',
    daily_income: '',
    cash_pledge: '',
    upgrade_bonus: '',
    image: '',
  })
  const [addingPlan, setAddingPlan] = useState(false)
  const [uploadingNewPlanImg, setUploadingNewPlanImg] = useState(false)
  const [popupEnabled, setPopupEnabled] = useState(String(settings.home_notice_enabled ?? '1') === '1')
  const [popupTitle, setPopupTitle] = useState(settings.home_notice_title || 'Notice')
  const [popupBody, setPopupBody] = useState(settings.home_notice_body || '')
  const [savingPopup, setSavingPopup] = useState(false)
  const [bannerEnabled, setBannerEnabled] = useState(String(settings.home_banner_enabled ?? '1') === '1')
  const [bannerTitle, setBannerTitle] = useState(settings.home_banner_title || 'EdpHydropower')
  const [bannerText, setBannerText] = useState(settings.home_banner_text || '')
  const [savingBanner, setSavingBanner] = useState(false)

  useEffect(() => {
    setPopupEnabled(String(settings.home_notice_enabled ?? '1') === '1')
    setPopupTitle(settings.home_notice_title || 'Notice')
    setPopupBody(settings.home_notice_body || '')
    setBannerEnabled(String(settings.home_banner_enabled ?? '1') === '1')
    setBannerTitle(settings.home_banner_title || 'EdpHydropower')
    setBannerText(settings.home_banner_text || '')
  }, [
    settings.home_notice_enabled,
    settings.home_notice_title,
    settings.home_notice_body,
    settings.home_banner_enabled,
    settings.home_banner_title,
    settings.home_banner_text,
  ])

  async function saveHomeBanner(e) {
    e.preventDefault()
    setSavingBanner(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          home_banner_enabled: bannerEnabled ? '1' : '0',
          home_banner_title: bannerTitle.trim() || 'EdpHydropower',
          home_banner_text: bannerText.trim(),
        }),
      })
      if (!res.ok) return showToast('Failed to save home banner.', 'error')
      showToast('Home scrolling banner saved!')
      await onRefresh()
    } finally {
      setSavingBanner(false)
    }
  }

  async function saveHomePopup(e) {
    e.preventDefault()
    setSavingPopup(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          home_notice_enabled: popupEnabled ? '1' : '0',
          home_notice_title: popupTitle.trim() || 'Notice',
          home_notice_body: popupBody,
        }),
      })
      if (!res.ok) return showToast('Failed to save home notice popup.', 'error')
      showToast('Home notice popup saved!')
      await onRefresh()
    } finally {
      setSavingPopup(false)
    }
  }

  async function addFaq(e) {
    e.preventDefault()
    const res = await fetch('/api/admin/faqs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(faqForm),
    })
    if (res.ok) {
      showToast('FAQ added!')
      setFaqForm({ question: '', answer: '' })
      await onRefresh()
    }
  }

  async function savePlan(p) {
    const res = await fetch('/api/admin/equipment', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      showToast(`${p.name || `Vip ${p.level}`} updated!`)
      await onRefresh()
    } else {
      showToast(data.error || 'Failed to update VIP plan.', 'error')
    }
  }

  async function handleNewPlanImage(file) {
    if (!file) return
    setUploadingNewPlanImg(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')
      setNewPlan((prev) => ({ ...prev, image: data.url }))
      showToast('VIP image uploaded!')
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'error')
    } finally {
      setUploadingNewPlanImg(false)
    }
  }

  async function addPlan(e) {
    e.preventDefault()
    setAddingPlan(true)
    try {
      const levelNum = Math.floor(Number(newPlan.level))
      const res = await fetch('/api/admin/equipment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          level: levelNum,
          name: newPlan.name.trim() || `Vip ${levelNum}`,
          daily_income: Number(newPlan.daily_income),
          cash_pledge: Number(newPlan.cash_pledge),
          upgrade_bonus: Number(newPlan.upgrade_bonus || 0),
          image: newPlan.image.trim() || '/images/vip4.jpg',
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        showToast(data.error || 'Failed to add VIP plan.', 'error')
        return
      }
      showToast(`${data.plan?.name || `Vip ${levelNum}`} added!`)
      setNewPlan({ level: '', name: '', daily_income: '', cash_pledge: '', upgrade_bonus: '', image: '' })
      await onRefresh()
    } finally {
      setAddingPlan(false)
    }
  }

  async function deletePlan(plan) {
    const res = await fetch(`/api/admin/equipment?id=${plan.id}`, { method: 'DELETE' })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      showToast(`${plan.name} deleted.`)
      await onRefresh()
    } else {
      showToast(data.error || 'Failed to delete VIP plan.', 'error')
    }
  }

  async function addNotice(e) {
    e.preventDefault()
    const res = await fetch('/api/admin/notices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noticeForm),
    })
    if (res.ok) {
      showToast('Notice published!')
      setNoticeForm({ title: '', body: '' })
      await onRefresh()
    }
  }

  return (
    <div className="space-y-3">
      {/* Home Page Popup Notice (বাংলা) */}
      <form onSubmit={saveHomePopup} className="bg-slate-900 border border-sky-500/40 rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold text-sky-400">Home Page Popup Notice (বাংলা)</div>
            <div className="text-[10.5px] text-slate-400 mt-0.5">
              যতবার হোম পেইজে যাবে ততবার এই নোটিশ দেখাবে
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPopupEnabled((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer shrink-0 ${
              popupEnabled ? 'bg-emerald-600 text-white' : 'bg-rose-600/80 text-white'
            }`}
          >
            {popupEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
        <Field label="Notice Title" value={popupTitle} onChange={setPopupTitle} placeholder="Notice" />
        <div>
          <label className="text-[11px] text-slate-400 block mb-1">
            Notice Message (বাংলায় লিখুন)
          </label>
          <textarea
            rows={5}
            value={popupBody}
            onChange={(e) => setPopupBody(e.target.value)}
            placeholder="এখানে বাংলায় নোটিশ লিখুন... যেকোনো লেখা হলুদ করতে [[জমা (ডিপোজিট)]] এভাবে লিখুন।"
            className="w-full p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white outline-none focus:border-sky-500 leading-relaxed"
          />
          <div className="text-[10px] text-slate-500 mt-1">
            Tip: যেকোনো লেখা হলুদ রঙে হাইলাইট করতে <b className="text-amber-300">[[লেখা]]</b> ব্যবহার করুন।
          </div>
        </div>
        <button
          type="submit"
          disabled={savingPopup}
          className="w-full h-9 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
        >
          {savingPopup ? 'Saving...' : 'Save Home Notice Popup'}
        </button>
      </form>

      {/* Home Scrolling Announcement Banner */}
      <form onSubmit={saveHomeBanner} className="bg-slate-900 border border-indigo-500/40 rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold text-indigo-300">Home Scrolling Banner (মারকুই ব্যানার)</div>
            <div className="text-[10.5px] text-slate-400 mt-0.5">
              হোম পেইজের মেগাফোন ব্যানারের টাইটেল ও নিচের চলমান লেখা পরিবর্তন করুন
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBannerEnabled((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer shrink-0 ${
              bannerEnabled ? 'bg-emerald-600 text-white' : 'bg-rose-600/80 text-white'
            }`}
          >
            {bannerEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
        <Field
          label="Banner Title (Static)"
          value={bannerTitle}
          onChange={setBannerTitle}
          placeholder="EdpHydropower"
        />
        <Field
          label="Scrolling Text (বাংলা বা English)"
          value={bannerText}
          onChange={setBannerText}
          placeholder="এখানে চলমান লেখা লিখুন..."
        />
        <button
          type="submit"
          disabled={savingBanner}
          className="w-full h-9 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
        >
          {savingBanner ? 'Saving...' : 'Save Scrolling Banner'}
        </button>
      </form>

      {/* VIP Plans */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-extrabold text-sky-400">VIP Equipment Plans</div>
          <span className="text-[10px] text-slate-400">Sorted by VIP level</span>
        </div>

        {/* Add New VIP Plan */}
        <form onSubmit={addPlan} className="bg-slate-800/60 border border-sky-500/30 rounded-xl p-2.5 space-y-2">
          <div className="text-[11px] font-bold text-emerald-400">+ Add New VIP Level</div>
          <div className="grid grid-cols-2 gap-1.5">
            <Field
              label="VIP Number (e.g. 5)"
              type="number"
              value={newPlan.level}
              onChange={(v) => setNewPlan((prev) => ({ ...prev, level: v }))}
              placeholder="5"
              required
            />
            <Field
              label="Name (Optional)"
              value={newPlan.name}
              onChange={(v) => setNewPlan((prev) => ({ ...prev, name: v }))}
              placeholder={newPlan.level ? `Vip ${newPlan.level}` : 'Vip 5'}
            />
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <Field
              label="Income"
              type="number"
              value={newPlan.daily_income}
              onChange={(v) => setNewPlan((prev) => ({ ...prev, daily_income: v }))}
              placeholder="5000"
              required
            />
            <Field
              label="Pledge"
              type="number"
              value={newPlan.cash_pledge}
              onChange={(v) => setNewPlan((prev) => ({ ...prev, cash_pledge: v }))}
              placeholder="80000"
              required
            />
            <Field
              label="Bonus"
              type="number"
              value={newPlan.upgrade_bonus}
              onChange={(v) => setNewPlan((prev) => ({ ...prev, upgrade_bonus: v }))}
              placeholder="1500"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <Field
                label="Image URL (Optional)"
                value={newPlan.image}
                onChange={(v) => setNewPlan((prev) => ({ ...prev, image: v }))}
                placeholder="/images/vip4.jpg"
              />
            </div>
            <label className="mt-4 px-2.5 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-[10.5px] font-bold flex items-center cursor-pointer shrink-0">
              {uploadingNewPlanImg ? 'Uploading...' : 'Upload'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingNewPlanImg}
                onChange={(e) => {
                  handleNewPlanImage(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={addingPlan || uploadingNewPlanImg}
            className="w-full h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {addingPlan ? 'Adding...' : 'Add VIP Level'}
          </button>
        </form>

        {[...plans]
          .sort((a, b) => Number(a.level || 0) - Number(b.level || 0))
          .map((plan) => (
            <PlanEditor key={plan.id} plan={plan} onSave={savePlan} onDelete={deletePlan} />
          ))}
      </div>

      {/* Notices */}
      <form onSubmit={addNotice} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2">
        <div className="text-xs font-extrabold text-amber-400">Notices</div>
        <Field label="Notice Title" value={noticeForm.title} onChange={(v) => setNoticeForm({ ...noticeForm, title: v })} required />
        <Field label="Message" value={noticeForm.body} onChange={(v) => setNoticeForm({ ...noticeForm, body: v })} required />
        <button type="submit" className="w-full h-8 rounded-lg bg-[#0b69ff] text-white text-xs font-bold cursor-pointer">
          Publish Notice
        </button>
        <div className="space-y-1.5 pt-2">
          {notices.map((n) => (
            <div key={n.id} className="bg-slate-800 rounded-lg p-2 flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-semibold">{n.title}</span>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/notices?id=${n.id}`, { method: 'DELETE' })
                  showToast('Notice deleted.')
                  await onRefresh()
                }}
                className="text-rose-400 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </form>

      {/* F & Q Manager */}
      <form onSubmit={addFaq} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2">
        <div className="text-xs font-extrabold text-cyan-400">F &amp; Q Manager</div>
        <Field label="Question" value={faqForm.question} onChange={(v) => setFaqForm({ ...faqForm, question: v })} placeholder="e.g. How to deposit?" required />
        <div>
          <label className="text-[11px] text-slate-400 block mb-1">Answer</label>
          <textarea
            rows={2}
            value={faqForm.answer}
            onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
            placeholder="Write the answer here..."
            required
            className="w-full p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white outline-none focus:border-sky-500"
          />
        </div>
        <button type="submit" className="w-full h-8 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer">
          Add FAQ
        </button>
        <div className="space-y-1.5 pt-2">
          {faqs.map((f) => (
            <div key={f.id} className="bg-slate-800 rounded-lg p-2 flex items-start justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="font-bold text-white truncate">{f.question}</div>
                <div className="text-[11px] text-slate-400 line-clamp-2">{f.answer}</div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/faqs?id=${f.id}`, { method: 'DELETE' })
                  showToast('FAQ deleted.')
                  await onRefresh()
                }}
                className="text-rose-400 cursor-pointer shrink-0 pt-0.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </form>
    </div>
  )
}

function PlanEditor({ plan, onSave, onDelete }) {
  const [p, setP] = useState(plan)

  useEffect(() => {
    setP(plan)
  }, [plan])

  return (
    <div className="bg-slate-800/70 rounded-xl p-2.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-white truncate">
          {p.name} <span className="text-[10px] text-sky-400 font-semibold">(Level {p.level})</span>
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onSave(p)}
            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10.5px] font-bold cursor-pointer"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined' && !window.confirm(`Delete ${p.name}?`)) return
              onDelete(p)
            }}
            className="p-1 rounded-lg bg-rose-600/20 hover:bg-rose-600/40 text-rose-400 cursor-pointer"
            title={`Delete ${p.name}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <Field label="VIP Level" type="number" value={p.level} onChange={(v) => setP({ ...p, level: Number(v) })} />
        <Field label="Name" value={p.name} onChange={(v) => setP({ ...p, name: v })} />
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        <Field label="Income" type="number" value={p.daily_income} onChange={(v) => setP({ ...p, daily_income: Number(v) })} />
        <Field label="Pledge" type="number" value={p.cash_pledge} onChange={(v) => setP({ ...p, cash_pledge: Number(v) })} />
        <Field label="Bonus" type="number" value={p.upgrade_bonus} onChange={(v) => setP({ ...p, upgrade_bonus: Number(v) })} />
      </div>
    </div>
  )
}

function SecurityTab({ admin, onRefresh, showToast }) {
  const [newUsername, setNewUsername] = useState(admin.username)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newUsername, currentPassword, newPassword }),
      })
      const json = await res.json()
      if (!res.ok) return showToast(json.error || 'Update failed.', 'error')
      showToast('Admin credentials updated!')
      setCurrentPassword('')
      setNewPassword('')
      await onRefresh()
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="text-xs font-extrabold text-rose-400 flex items-center gap-1.5">
        <Lock className="w-4 h-4" /> Change Admin Username &amp; Password
      </div>
      <Field label="Admin Username" value={newUsername} onChange={setNewUsername} required />
      <Field label="Current Admin Password" type="password" value={currentPassword} onChange={setCurrentPassword} required />
      <Field label="New Admin Password (optional)" type="password" value={newPassword} onChange={setNewPassword} placeholder="Min 6 characters" />
      <button
        type="submit"
        disabled={saving}
        className="w-full h-10 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer"
      >
        {saving ? 'Updating...' : 'Update Admin Credentials'}
      </button>
    </form>
  )
}

function Field({ label, value, onChange, type = 'text', placeholder = '', required = false, step }) {
  return (
    <div>
      <label className="text-[11px] text-slate-400 block mb-1">{label}</label>
      <input
        type={type}
        step={step}
        value={value}
        placeholder={placeholder}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-9 px-2.5 rounded-lg bg-slate-800 border border-slate-700 outline-none focus:border-sky-500 text-xs text-white"
      />
    </div>
  )
}

function StatusBadge({ status }) {
  const cls =
    status === 'Success' || status === 'Completed'
      ? 'bg-emerald-500/20 text-emerald-300'
      : status === 'Rejected'
      ? 'bg-rose-500/20 text-rose-300'
      : 'bg-amber-500/20 text-amber-300'
  return <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full ${cls}`}>{status}</span>
}
