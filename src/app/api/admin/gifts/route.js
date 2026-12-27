import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb, logAdminAudit } from '@/lib/mongo'

export async function POST(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const code = String(body.code || '').trim().toUpperCase()
    const amount = Math.floor(Number(body.amount || 0))
    const maxClaims = Math.floor(Number(body.max_claims || 0))
    const description = String(body.description || 'Bonus gift code').trim()

    if (!code || amount <= 0) {
      return NextResponse.json({ error: 'Valid code and positive max amount required.' }, { status: 400 })
    }
    if (maxClaims < 0) {
      return NextResponse.json({ error: 'Max users cannot be negative.' }, { status: 400 })
    }

    const db = await getMongoDb()
    const existing = await db.collection('gift_codes').findOne({ code })
    await db.collection('gift_codes').updateOne(
      { code },
      {
        $set: {
          code,
          amount,
          max_amount: amount,
          max_claims: maxClaims,
          claimed_count: existing?.claimed_count || 0,
          description,
        },
      },
      { upsert: true }
    )

    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: 'GIFT_SAVED',
      target: `Code: ${code}`,
      details: `Max ৳${amount} · Limit: ${maxClaims > 0 ? `${maxClaims} users` : 'Unlimited'}`,
    })

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Failed to save gift code.' }, { status: 500 })
  }
}

export async function DELETE(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const code = String(searchParams.get('code') || '').trim().toUpperCase()
  if (!code) return NextResponse.json({ error: 'Missing code.' }, { status: 400 })

  const db = await getMongoDb()
  await db.collection('gift_codes').deleteOne({ code })
  await logAdminAudit(db, {
    adminUsername: admin.username,
    action: 'GIFT_DELETED',
    target: `Code: ${code}`,
  })
  return NextResponse.json({ ok: true })
}
