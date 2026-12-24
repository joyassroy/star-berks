import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getDb, getSiteConfig, formatTimestamp } from '@/lib/db'

export async function PATCH(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const id = Number(body.id)
    const status = body.status === 'Success' ? 'Success' : 'Rejected'

    const db = getDb()
    const deposit = db.prepare('SELECT * FROM deposits WHERE id = ?').get(id)
    if (!deposit) return NextResponse.json({ error: 'Deposit not found.' }, { status: 404 })

    if (deposit.status !== 'Pending') {
      return NextResponse.json({ error: 'Deposit has already been processed.' }, { status: 400 })
    }

    db.prepare('UPDATE deposits SET status = ? WHERE id = ?').run(status, id)

    if (status === 'Success') {
      const { settings } = getSiteConfig(db)
      const rate = Number(settings.usdt_rate || 127)
      const bdtCredit = deposit.currency === 'USD' ? Number(deposit.amount) * rate : Number(deposit.amount)

      db.prepare(
        'UPDATE users SET balance = ROUND(balance + ?, 2), recharge_total = ROUND(recharge_total + ?, 2) WHERE id = ?'
      ).run(bdtCredit, bdtCredit, deposit.user_id)

      db.prepare(
        'INSERT INTO user_records (user_id, title, category, amount, created_at) VALUES (?, ?, ?, ?, ?)'
      ).run(deposit.user_id, `Deposit Approved (${deposit.method})`, 'Income', bdtCredit, formatTimestamp())
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Admin deposit update error:', err)
    return NextResponse.json({ error: 'Failed to process deposit.' }, { status: 500 })
  }
}
