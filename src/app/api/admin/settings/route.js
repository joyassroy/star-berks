import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb } from '@/lib/mongo'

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
    const db = await getMongoDb()

    for (const key of ALLOWED_KEYS) {
      if (body[key] !== undefined) {
        await db.collection('site_settings').updateOne(
          { key },
          { $set: { key, value: String(body[key]).trim() } },
          { upsert: true }
        )
      }
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Settings update error:', err)
    return NextResponse.json({ error: 'Failed to save settings.' }, { status: 500 })
  }
}
