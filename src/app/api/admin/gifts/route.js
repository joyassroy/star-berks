import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb } from '@/lib/mongo'

export async function POST(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const code = String(body.code || '').trim().toUpperCase()
    const amount = Number(body.amount || 0)
    const description = String(body.description || 'Bonus gift code').trim()

    if (!code || amount <= 0) {
      return NextResponse.json({ error: 'Valid code and positive amount required.' }, { status: 400 })
    }

    const db = await getMongoDb()
    await db.collection('gift_codes').updateOne(
      { code },
      { $set: { code, amount, description } },
      { upsert: true }
    )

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
  return NextResponse.json({ ok: true })
}
