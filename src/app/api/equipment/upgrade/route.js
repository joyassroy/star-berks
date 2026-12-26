import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb, getNextId, formatTimestamp, round2, stripMongoId } from '@/lib/mongo'

export async function POST(req) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const level = Number(body.level || 0)

    const db = await getMongoDb()
    const plan = await db.collection('equipment_plans').findOne({ level })
    if (!plan) {
      return NextResponse.json({ error: 'Invalid equipment plan.' }, { status: 404 })
    }

    const dbUser = await db.collection('users').findOne({ id: Number(user.id) })
    if (!dbUser) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 })
    }

    const currentOwned =
      Array.isArray(dbUser.owned_vips) && dbUser.owned_vips.length > 0
        ? [...new Set(dbUser.owned_vips.map(Number).filter((n) => n > 0))]
        : Number(dbUser.vip_level || 0) > 0
        ? [Number(dbUser.vip_level)]
        : []

    if (currentOwned.includes(Number(plan.level))) {
      return NextResponse.json({ error: `You already own ${plan.name}.` }, { status: 400 })
    }

    if (Number(dbUser.balance) < Number(plan.cash_pledge)) {
      return NextResponse.json(
        { error: `Insufficient balance. Need ৳${Number(plan.cash_pledge).toLocaleString()} to purchase ${plan.name}.` },
        { status: 400 }
      )
    }

    const nextOwned = [...new Set([...currentOwned, Number(plan.level)])].sort((a, b) => a - b)
    const nextVipLevel = Math.max(Number(dbUser.vip_level || 0), Number(plan.level))
    const now = formatTimestamp()
    const netDelta = Number(plan.upgrade_bonus) - Number(plan.cash_pledge)
    await db.collection('users').updateOne(
      { id: Number(user.id) },
      {
        $set: {
          vip_level: nextVipLevel,
          owned_vips: nextOwned,
          balance: round2(Number(dbUser.balance) + netDelta),
          total_income: round2(Number(dbUser.total_income) + Number(plan.upgrade_bonus)),
        },
      }
    )

    const recId = await getNextId(db, 'user_records')
    await db.collection('user_records').insertOne({
      id: recId,
      user_id: Number(user.id),
      title: `Upgraded to ${plan.name} (+Bonus)`,
      category: 'Upgrade',
      amount: Number(plan.upgrade_bonus),
      created_at: now,
    })

    return NextResponse.json({ ok: true, plan: stripMongoId(plan) })
  } catch (err) {
    console.error('Upgrade error:', err)
    return NextResponse.json({ error: 'Failed to upgrade equipment.' }, { status: 500 })
  }
}
