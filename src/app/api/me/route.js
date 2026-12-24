import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getDb, getSiteConfig } from '@/lib/db'

export async function GET() {
  const user = await getSessionUser()
  const db = getDb()
  const plans = db.prepare('SELECT * FROM equipment_plans ORDER BY level ASC').all().map((r) => ({ ...r }))
  const notices = db.prepare('SELECT * FROM notices ORDER BY id DESC').all().map((r) => ({ ...r }))
  const { settings, paymentMethods } = getSiteConfig(db)

  return NextResponse.json({ user: user || null, plans, notices, settings, paymentMethods })
}
