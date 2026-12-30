import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb, getSiteConfig, stripMongoId, round2 } from '@/lib/mongo'

export async function GET() {
  const admin = await getAdminSession()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = await getMongoDb()
  const [rawUsers, rawWallets, rawDeposits, rawWithdrawals, rawPayments, rawPlans, rawNotices, rawGifts, rawAuditLogs, config] =
    await Promise.all([
      db.collection('users').find({}).sort({ id: -1 }).toArray(),
      db.collection('bound_wallets').find({}).toArray(),
      db.collection('deposits').find({}).sort({ id: -1 }).toArray(),
      db.collection('withdrawals').find({}).sort({ id: -1 }).toArray(),
      db.collection('payment_methods').find({}).sort({ id: 1 }).toArray(),
      db.collection('equipment_plans').find({}).sort({ level: 1 }).toArray(),
      db.collection('notices').find({}).sort({ id: -1 }).toArray(),
      db.collection('gift_codes').find({}).toArray(),
      db.collection('audit_logs').find({}).sort({ id: -1 }).limit(200).toArray(),
      getSiteConfig(db),
    ])

  const userMap = new Map(rawUsers.map((u) => [Number(u.id), u]))
  const walletMap = new Map(rawWallets.map((w) => [Number(w.user_id), w]))

  // Track users who have at least one approved (Success) deposit
  const depositedUserIds = new Set(
    rawDeposits.filter((d) => d.status === 'Success').map((d) => Number(d.user_id))
  )

  // Compute Level 1 referral counts per refer_code (L1 total + L1 deposited & active VIP)
  const l1ReferCountMap = new Map()
  const l1VipCountMap = new Map()
  for (const r of rawUsers) {
    const refCode = r.referred_by ? String(r.referred_by).trim().toUpperCase() : ''
    if (!refCode) continue
    l1ReferCountMap.set(refCode, (l1ReferCountMap.get(refCode) || 0) + 1)

    const hasVip =
      Number(r.vip_level || 0) >= 1 ||
      (Array.isArray(r.owned_vips) && r.owned_vips.some((v) => Number(v) >= 1))
    const hasDeposited = Number(r.recharge_total || 0) > 0 || depositedUserIds.has(Number(r.id))
    if (hasVip && hasDeposited) {
      l1VipCountMap.set(refCode, (l1VipCountMap.get(refCode) || 0) + 1)
    }
  }

  const users = rawUsers.map((u) => {
    const w = walletMap.get(Number(u.id))
    const code = u.refer_code ? String(u.refer_code).trim().toUpperCase() : ''
    return {
      id: u.id,
      uid: u.uid,
      name: u.name,
      phone: u.phone,
      vip_level: u.vip_level,
      balance: u.balance,
      recharge_total: u.recharge_total,
      total_income: u.total_income,
      today_income: u.today_income,
      refer_code: u.refer_code,
      l1_refer_count: code ? l1ReferCountMap.get(code) || 0 : 0,
      l1_vip_count: code ? l1VipCountMap.get(code) || 0 : 0,
      language: u.language || 'বাংলা',
      has_withdraw_password: u.withdraw_password_hash ? 1 : 0,
      wallet_type: w?.wallet_type || null,
      wallet_address: w?.account_address || null,
      created_at: u.created_at,
    }
  })

  const deposits = rawDeposits.map((d) => {
    const u = userMap.get(Number(d.user_id))
    return { ...stripMongoId(d), user_name: u?.name || 'User', user_phone: u?.phone || '' }
  })

  const withdrawals = rawWithdrawals.map((w) => {
    const u = userMap.get(Number(w.user_id))
    return { ...stripMongoId(w), user_name: u?.name || 'User', user_phone: u?.phone || '' }
  })

  const paymentMethods = rawPayments.map(stripMongoId)

  return NextResponse.json({
    admin,
    stats: {
      totalUsers: users.length,
      vipUsers: users.filter((u) => Number(u.vip_level) > 0).length,
      totalBalance: round2(users.reduce((s, u) => s + Number(u.balance || 0), 0)),
      pendingDeposits: deposits.filter((d) => d.status === 'Pending').length,
      pendingWithdrawals: withdrawals.filter((w) => w.status === 'Pending').length,
      activePayments: paymentMethods.filter((p) => Number(p.is_active) === 1).length,
    },
    users,
    deposits,
    withdrawals,
    paymentMethods,
    settings: config.settings,
    faqs: config.faqs || [],
    plans: rawPlans.map(stripMongoId),
    notices: rawNotices.map(stripMongoId),
    giftCodes: rawGifts.map(stripMongoId),
    auditLogs: rawAuditLogs.map(stripMongoId),
  })
}
