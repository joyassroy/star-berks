import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getDb } from '@/lib/db'

const ALLOWED_KEYS = [
  'telegram_support',
  'whatsapp_support',
  'support_note',
  'usdt_rate',
  'withdraw_fee_percent',
  'withdraw_min_bdt',
  'withdraw_min_usdt',
  'withdraw_hours',
]

export async function PATCH(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const db = getDb()
    const stmt = db.prepare(
      'INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
    )

    for (const key of ALLOWED_KEYS) {
      if (body[key] !== undefined) {
        stmt.run(key, String(body[key]).trim())
      }
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Settings update error:', err)
    return NextResponse.json({ error: 'Failed to save settings.' }, { status: 500 })
  }
}
