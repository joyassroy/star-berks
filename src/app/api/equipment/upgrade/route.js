import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getDb, formatTimestamp } from '@/lib/db'

export async function POST(req) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const level = Number(body.level || 0)

    const db = getDb()
    const plan = db.prepare('SELECT * FROM equipment_plans WHERE level = ?').get(level)
    if (!plan) {
      return NextResponse.json({ error: 'Invalid equipment plan.' }, { status: 404 })
    }

    const dbUser = db.prepare('SELECT vip_level, balance FROM users WHERE id = ?').get(user.id)
    if (dbUser.vip_level >= plan.level) {
      return NextResponse.json({ error: `You are already at ${plan.name} or higher.` }, { status: 400 })
    }

    if (dbUser.balance < plan.cash_pledge) {
      return NextResponse.json(
        { error: `Insufficient balance. Need ৳${plan.cash_pledge.toLocaleString()} to upgrade to ${plan.name}.` },
        { status: 400 }
      )
    }

    const now = formatTimestamp()
    const netDelta = plan.upgrade_bonus - plan.cash_pledge
    db.prepare(
      `UPDATE users
       SET vip_level = ?,
           balance = ROUND(balance + ?, 2),
           total_income = ROUND(total_income + ?, 2)
       WHERE id = ?`
    ).run(plan.level, netDelta, plan.upgrade_bonus, user.id)

    db.prepare(
      'INSERT INTO user_records (user_id, title, category, amount, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(user.id, `Upgraded to ${plan.name} (+Bonus)`, 'Upgrade', plan.upgrade_bonus, now)

    return NextResponse.json({ ok: true, plan })
  } catch (err) {
    console.error('Upgrade error:', err)
    return NextResponse.json({ error: 'Failed to upgrade equipment.' }, { status: 500 })
  }
}
