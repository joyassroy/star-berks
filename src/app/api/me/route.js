import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getDb } from '@/lib/db'

export async function GET() {
  const user = await getSessionUser()
  const db = getDb()
  const plans = db.prepare('SELECT * FROM equipment_plans ORDER BY level ASC').all()
  const notices = db.prepare('SELECT * FROM notices ORDER BY id DESC').all()

  if (!user) {
    return NextResponse.json({ user: null, plans, notices }, { status: 200 })
  }

  return NextResponse.json({ user, plans, notices })
}
