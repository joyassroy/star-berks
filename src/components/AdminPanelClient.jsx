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
} from 'lucide-react'
import Toast from './Toast'
import { formatBDT } from '@/lib/i18n'

const TABS = [
  { id: 'overview', label: 'Overview', icon: Shield },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'deposits', label: 'Deposits', icon: ArrowDownCircle },
  { id: 'withdrawals', label: 'Withdraws', icon: ArrowUpCircle },
  { id: 'payments', label: 'Payments', icon: Wallet },
  { id: 'images', label: 'Images', icon: ImageIcon },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'content', label: 'Plans/Gifts', icon: Layers },
  { id: 'security', label: 'Security', icon: Lock },
]

export default function AdminPanelClient({ initialAdmin }) {
  const [admin, setAdmin] = useState(initialAdmin)
  const [tab, setTab] = useState('overview')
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

  return (
    <div className="min-h-dvh bg-[#0f172a] text-slate-100 flex flex-col pb-8">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0b1224]/95 backdrop-blur-md border-b border-slate-800 px-3.5 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#00a8ff] to-[#0b69ff] flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-extrabold leading-tight truncate">EDP Hydropower Admin</div>
            <div className="text-[11px] text-slate-400">Admin: {admin.username}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={loadDashboard}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-sky-400 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-8 h-8 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 flex items-center justify-center text-rose-400 cursor-pointer"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Scrollable Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar px-3 py-2.5 bg-[#0f172a] border-b border-slate-800 sticky top-[57px] z-20">
        {TABS.map((item) => {
          const Icon = item.icon
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-bold shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0b69ff] text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          )
        })}
      </div>

      {/* Tab Body */}
      <main className="p-3 space-y-3 flex-1">
        {!data ? (
          <div className="text-center py-12 text-slate-400 text-sm">Loading admin data...</div>
        ) : (
          <>
            {tab === 'overview' && <OverviewTab stats={data.stats} onJump={setTab} />}
            {tab === 'users' && <UsersTab users={data.users} onRefresh={loadDashboard} showToast={showToast} />}
            {tab === 'deposits' && <DepositsTab deposits={data.deposits} onRefresh={loadDashboard} showToast={showToast} />}
            {tab === 'withdrawals' && <WithdrawalsTab withdrawals={data.withdrawals} onRefresh={loadDashboard} showToast={showToast} />}
            {tab === 'payments' && <PaymentsTab paymentMethods={data.paymentMethods} onRefresh={loadDashboard} showToast={showToast} />}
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
                giftCodes={data.giftCodes}
                faqs={data.faqs || []}
                onRefresh={loadDashboard}
                showToast={showToast}
              />
            )}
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

function UsersTab({ users, onRefresh, showToast }) {
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.phone.includes(search) ||
      u.uid.includes(search)
  )

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 h-10">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, phone, or UID..."
          className="flex-1 bg-transparent outline-none text-xs text-white"
        />
      </div>

      {filtered.map((u) => (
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
          <Field label="VIP Level (0-4)" type="number" value={form.vip_level} onChange={(v) => setForm({ ...form, vip_level: v })} />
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
      {deposits.map((d) => (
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
      {withdrawals.map((w) => (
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
        {plans.map((plan) => {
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
      <Field label="Telegram Support (@username or URL)" value={form.telegram_support || ''} onChange={(v) => setForm({ ...form, telegram_support: v })} />
      <Field label="WhatsApp Support (Number or URL)" value={form.whatsapp_support || ''} onChange={(v) => setForm({ ...form, whatsapp_support: v })} />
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

function ContentTab({ plans, notices, giftCodes, faqs = [], onRefresh, showToast }) {
  const [noticeForm, setNoticeForm] = useState({ title: '', body: '' })
  const [giftForm, setGiftForm] = useState({ code: '', amount: '', description: '' })
  const [faqForm, setFaqForm] = useState({ question: '', answer: '' })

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
    if (res.ok) {
      showToast(`${p.name} updated!`)
      await onRefresh()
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

  async function addGift(e) {
    e.preventDefault()
    const res = await fetch('/api/admin/gifts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(giftForm),
    })
    if (res.ok) {
      showToast('Gift code saved!')
      setGiftForm({ code: '', amount: '', description: '' })
      await onRefresh()
    }
  }

  return (
    <div className="space-y-3">
      {/* VIP Plans */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
        <div className="text-xs font-extrabold text-sky-400">VIP Equipment Plans</div>
        {plans.map((plan) => (
          <PlanEditor key={plan.id} plan={plan} onSave={savePlan} />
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

      {/* Gift Codes */}
      <form onSubmit={addGift} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2">
        <div className="text-xs font-extrabold text-pink-400">Gift Codes</div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Code" value={giftForm.code} onChange={(v) => setGiftForm({ ...giftForm, code: v })} placeholder="VIP200" required />
          <Field label="Amount (৳)" type="number" value={giftForm.amount} onChange={(v) => setGiftForm({ ...giftForm, amount: v })} required />
        </div>
        <Field label="Description" value={giftForm.description} onChange={(v) => setGiftForm({ ...giftForm, description: v })} />
        <button type="submit" className="w-full h-8 rounded-lg bg-pink-600 text-white text-xs font-bold cursor-pointer">
          Save Gift Code
        </button>
        <div className="space-y-1.5 pt-2">
          {giftCodes.map((g) => (
            <div key={g.code} className="bg-slate-800 rounded-lg p-2 flex items-center justify-between text-xs">
              <span><b className="text-pink-300">{g.code}</b> — ৳{g.amount}</span>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/gifts?code=${g.code}`, { method: 'DELETE' })
                  showToast('Gift code deleted.')
                  await onRefresh()
                }}
                className="text-rose-400 cursor-pointer"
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

function PlanEditor({ plan, onSave }) {
  const [p, setP] = useState(plan)
  return (
    <div className="bg-slate-800/70 rounded-xl p-2.5 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-white">{p.name}</span>
        <button
          type="button"
          onClick={() => onSave(p)}
          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10.5px] font-bold cursor-pointer"
        >
          Save
        </button>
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
