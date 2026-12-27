import crypto from 'node:crypto'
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
      return NextResponse.json({ error: 'Invalid gift code.' }, { status: 404 })
    }

    const already = await db.collection('gift_redemptions').findOne({ user_id: Number(user.id), code })
    if (already) {
      return NextResponse.json({ error: 'You have already redeemed this gift code.' }, { status: 409 })
    }

    const maxClaims = Number(gift.max_claims || 0)
    if (maxClaims > 0) {
      // Atomically claim a slot so concurrent users cannot exceed max_claims
      const claimResult = await db.collection('gift_codes').findOneAndUpdate(
        {
          code,
          $or: [
            { claimed_count: { $exists: false } },
            { claimed_count: { $lt: maxClaims } },
          ],
        },
        { $inc: { claimed_count: 1 } },
        { returnDocument: 'after' }
      )
      if (!claimResult) {
        return NextResponse.json(
          { error: 'এই গিফট কোডের লিমিট শেষ হয়ে গেছে। (Gift code limit reached)' },
          { status: 410 }
        )
      }
    } else {
      await db.collection('gift_codes').updateOne({ code }, { $inc: { claimed_count: 1 } })
    }

    // Dynamic random reward between 1 and maxAmount (never exceeding maxAmount)
    const maxAmount = Math.max(1, Math.floor(Number(gift.max_amount || gift.amount || 1)))
    const rewardAmount = maxAmount === 1 ? 1 : crypto.randomInt(1, maxAmount + 1)

    const now = formatTimestamp()
    const redId = await getNextId(db, 'gift_redemptions')
    await db.collection('gift_redemptions').insertOne({
      id: redId,
      user_id: Number(user.id),
      code,
      amount: rewardAmount,
      created_at: now,
    })

    const dbUser = await db.collection('users').findOne({ id: Number(user.id) })
    await db.collection('users').updateOne(
      { id: Number(user.id) },
      {
        $set: {
          balance: round2(Number(dbUser.balance) + rewardAmount),
          total_income: round2(Number(dbUser.total_income) + rewardAmount),
          today_income: round2(Number(dbUser.today_income) + rewardAmount),
        },
      }
    )

    const recId = await getNextId(db, 'user_records')
    await db.collection('user_records').insertOne({
      id: recId,
      user_id: Number(user.id),
      title: `Gift Code: ${code}`,
      category: 'Gift',
      amount: rewardAmount,
      created_at: now,
    })

    return NextResponse.json({ ok: true, amount: rewardAmount, maxAmount, description: gift.description })
  } catch (err) {
    console.error('Gift redeem error:', err)
    return NextResponse.json({ error: 'Failed to redeem gift code.' }, { status: 500 })
  }
}
