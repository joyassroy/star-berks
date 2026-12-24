import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getDb, getSiteConfig } from '@/lib/db'

export async function GET() {
  const admin = await getAdminSession()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = getDb()
  const users = db
    .prepare(
      `SELECT u.id, u.uid, u.name, u.phone, u.vip_level, u.balance, u.recharge_total,
              u.total_income, u.today_income, u.refer_code, u.language,
              (CASE WHEN u.withdraw_password_hash IS NOT NULL THEN 1 ELSE 0 END) AS has_withdraw_password,
              w.wallet_type, w.account_address AS wallet_address, u.created_at
       FROM users u
       LEFT JOIN bound_wallets w ON w.user_id = u.id
       ORDER BY u.id DESC`
    )
    .all()
    .map((r) => ({ ...r }))

  const deposits = db
    .prepare(
      `SELECT d.*, u.name AS user_name, u.phone AS user_phone
       FROM deposits d
       LEFT JOIN users u ON u.id = d.user_id
       ORDER BY d.id DESC`
    )
    .all()
    .map((r) => ({ ...r }))

  const withdrawals = db
    .prepare(
      `SELECT w.*, u.name AS user_name, u.phone AS user_phone
       FROM withdrawals w
       LEFT JOIN users u ON u.id = w.user_id
       ORDER BY w.id DESC`
    )
    .all()
    .map((r) => ({ ...r }))

  const allPaymentMethods = db
    .prepare('SELECT * FROM payment_methods ORDER BY id ASC')
    .all()
    .map((r) => ({ ...r }))

  const plans = db
    .prepare('SELECT * FROM equipment_plans ORDER BY level ASC')
    .all()
    .map((r) => ({ ...r }))

  const notices = db
    .prepare('SELECT * FROM notices ORDER BY id DESC')
    .all()
    .map((r) => ({ ...r }))

  const giftCodes = db
    .prepare('SELECT * FROM gift_codes')
    .all()
    .map((r) => ({ ...r }))

  const { settings } = getSiteConfig(db)

  return NextResponse.json({
    admin,
    stats: {
      totalUsers: users.length,
      vipUsers: users.filter((u) => Number(u.vip_level) > 0).length,
      totalBalance: Number(users.reduce((s, u) => s + Number(u.balance || 0), 0).toFixed(2)),
      pendingDeposits: deposits.filter((d) => d.status === 'Pending').length,
      pendingWithdrawals: withdrawals.filter((w) => w.status === 'Pending').length,
      activePayments: allPaymentMethods.filter((p) => Number(p.is_active) === 1).length,
    },
    users,
    deposits,
    withdrawals,
    paymentMethods: allPaymentMethods,
    settings,
    plans,
    notices,
    giftCodes,
  })
}
