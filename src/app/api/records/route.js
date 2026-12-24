import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getDb } from '@/lib/db'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const db = getDb()
  const records = db
    .prepare('SELECT * FROM user_records WHERE user_id = ? ORDER BY id DESC')
    .all(user.id)

  const team = db
    .prepare(
      `SELECT id, uid, name, phone, vip_level, recharge_total, total_income, created_at
       FROM users
       WHERE referred_by = ?
       ORDER BY id DESC`
    )
    .all(user.refer_code)

  return NextResponse.json({ records, team })
}
