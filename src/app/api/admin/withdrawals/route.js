import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getDb, getSiteConfig } from '@/lib/db'

export async function PATCH(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const id = Number(body.id)
    const status = body.status === 'Completed' ? 'Completed' : 'Rejected'

    const db = getDb()
    const withdrawal = db.prepare('SELECT * FROM withdrawals WHERE id = ?').get(id)
    if (!withdrawal) return NextResponse.json({ error: 'Withdrawal not found.' }, { status: 404 })

    if (withdrawal.status !== 'Pending') {
      return NextResponse.json({ error: 'Withdrawal has already been processed.' }, { status: 400 })
    }

    db.prepare('UPDATE withdrawals SET status = ? WHERE id = ?').run(status, id)

    if (status === 'Rejected') {
      const { settings } = getSiteConfig(db)
      const rate = Number(settings.usdt_rate || 127)
      const refundBdt = withdrawal.currency === 'USD' ? Number(withdrawal.amount) * rate : Number(withdrawal.amount)
      db.prepare('UPDATE users SET balance = ROUND(balance + ?, 2) WHERE id = ?').run(refundBdt, withdrawal.user_id)
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Admin withdraw update error:', err)
    return NextResponse.json({ error: 'Failed to process withdrawal.' }, { status: 500 })
  }
}
