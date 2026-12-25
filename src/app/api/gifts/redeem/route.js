import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb, getNextId, formatTimestamp, round2 } from '@/lib/mongo'

export async function POST(req) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const code = String(body.code || '').trim().toUpperCase()
    if (!code) {
      return NextResponse.json({ error: 'Enter a gift code.' }, { status: 400 })
    }

    const db = await getMongoDb()
    const gift = await db.collection('gift_codes').findOne({ code })
    if (!gift) {
      return NextResponse.json({ error: 'Invalid gift code. Try WELCOME50, JEXO100, or GREEN25.' }, { status: 404 })
    }

    const already = await db.collection('gift_redemptions').findOne({ user_id: Number(user.id), code })
    if (already) {
      return NextResponse.json({ error: 'You have already redeemed this gift code.' }, { status: 409 })
    }

    const now = formatTimestamp()
    const redId = await getNextId(db, 'gift_redemptions')
    await db.collection('gift_redemptions').insertOne({ id: redId, user_id: Number(user.id), code, created_at: now })

    const dbUser = await db.collection('users').findOne({ id: Number(user.id) })
    await db.collection('users').updateOne(
      { id: Number(user.id) },
      {
        $set: {
          balance: round2(Number(dbUser.balance) + Number(gift.amount)),
          total_income: round2(Number(dbUser.total_income) + Number(gift.amount)),
          today_income: round2(Number(dbUser.today_income) + Number(gift.amount)),
        },
      }
    )

    const recId = await getNextId(db, 'user_records')
    await db.collection('user_records').insertOne({
      id: recId,
      user_id: Number(user.id),
      title: `Gift Code: ${code}`,
      category: 'Gift',
      amount: Number(gift.amount),
      created_at: now,
    })

    return NextResponse.json({ ok: true, amount: gift.amount, description: gift.description })
  } catch (err) {
    console.error('Gift redeem error:', err)
    return NextResponse.json({ error: 'Failed to redeem gift code.' }, { status: 500 })
  }
}
