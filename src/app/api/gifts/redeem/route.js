import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getDb, formatTimestamp } from '@/lib/db'

export async function POST(req) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const code = String(body.code || '').trim().toUpperCase()
    if (!code) {
      return NextResponse.json({ error: 'Enter a gift code.' }, { status: 400 })
    }

    const db = getDb()
    const gift = db.prepare('SELECT * FROM gift_codes WHERE code = ?').get(code)
    if (!gift) {
      return NextResponse.json({ error: 'Invalid gift code. Try WELCOME50, JEXO100, or GREEN25.' }, { status: 404 })
    }

    const already = db
      .prepare('SELECT id FROM gift_redemptions WHERE user_id = ? AND code = ?')
      .get(user.id, code)
    if (already) {
      return NextResponse.json({ error: 'You have already redeemed this gift code.' }, { status: 409 })
    }

    const now = formatTimestamp()
    db.prepare('INSERT INTO gift_redemptions (user_id, code, created_at) VALUES (?, ?, ?)').run(
      user.id,
      code,
      now
    )
    db.prepare(
      `UPDATE users
       SET balance = ROUND(balance + ?, 2),
           total_income = ROUND(total_income + ?, 2),
           today_income = ROUND(today_income + ?, 2)
       WHERE id = ?`
    ).run(gift.amount, gift.amount, gift.amount, user.id)

    db.prepare(
      'INSERT INTO user_records (user_id, title, category, amount, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(user.id, `Gift Code: ${code}`, 'Gift', gift.amount, now)

    return NextResponse.json({ ok: true, amount: gift.amount, description: gift.description })
  } catch (err) {
    console.error('Gift redeem error:', err)
    return NextResponse.json({ error: 'Failed to redeem gift code.' }, { status: 500 })
  }
}
