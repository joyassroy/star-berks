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

  const users = rawUsers.map((u) => {
    const w = walletMap.get(Number(u.id))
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
