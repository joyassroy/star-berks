import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb, getNextId, formatTimestamp, round2 } from '@/lib/mongo'

export async function POST() {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const db = await getMongoDb()
    const dbUser = await db.collection('users').findOne({ id: Number(user.id) })
    if (!dbUser) return NextResponse.json({ error: 'User not found.' }, { status: 404 })

    const now = new Date()
    const todayStr = now.toISOString().slice(0, 10)
    if (dbUser.last_power_at && String(dbUser.last_power_at).slice(0, 10) === todayStr) {
      return NextResponse.json(
        { error: 'Today power session is already completed. Come back tomorrow!' },
        { status: 400 }
      )
    }

    let reward = 0.67
    if (Number(dbUser.vip_level) > 0) {
      const plan = await db.collection('equipment_plans').findOne({ level: Number(dbUser.vip_level) })
      if (plan) reward = Number(plan.daily_income)
    }

    const timestamp = formatTimestamp(now)
    await db.collection('users').updateOne(
      { id: Number(user.id) },
      {
        $set: {
          balance: round2(Number(dbUser.balance) + reward),
          total_income: round2(Number(dbUser.total_income) + reward),
          today_income: round2(Number(dbUser.today_income) + reward),
          last_power_at: timestamp,
        },
      }
    )

    const recId = await getNextId(db, 'user_records')
    await db.collection('user_records').insertOne({
      id: recId,
      user_id: Number(user.id),
      title: `Start Power Reward (VIP${dbUser.vip_level})`,
      category: 'Power',
      amount: reward,
      created_at: timestamp,
    })

    return NextResponse.json({ ok: true, reward })
  } catch (err) {
    console.error('Start power error:', err)
    return NextResponse.json({ error: 'Failed to start power.' }, { status: 500 })
  }
}
