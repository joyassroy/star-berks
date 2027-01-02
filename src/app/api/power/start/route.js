import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb, getNextId, formatTimestamp, round2 } from '@/lib/mongo'

const DAILY_COMMISSION_RATES = [
  { level: 1, rate: 0.12, label: '12%' },
  { level: 2, rate: 0.06, label: '6%' },
  { level: 3, rate: 0.03, label: '3%' },
]

function getDhakaDateStr(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function getOwnedVips(dbUser) {
  if (Array.isArray(dbUser.owned_vips) && dbUser.owned_vips.length > 0) {
    return [...new Set(dbUser.owned_vips.map(Number).filter((n) => n > 0))].sort((a, b) => a - b)
  }
  if (Number(dbUser.vip_level || 0) > 0) {
    return [Number(dbUser.vip_level)]
  }
  return []
}

export async function POST() {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const db = await getMongoDb()
    const dbUser = await db.collection('users').findOne({ id: Number(user.id) })
    if (!dbUser) return NextResponse.json({ error: 'User not found.' }, { status: 404 })

    // Daily check by Bangladesh calendar date (once per day, 12:00 AM - 11:59 PM BST)
    const now = new Date()
    const todayStr = getDhakaDateStr(now)
    const lastDateStr = dbUser.last_power_date
      ? String(dbUser.last_power_date)
      : dbUser.last_power_at
      ? String(dbUser.last_power_at).slice(0, 10)
      : ''

    if (lastDateStr === todayStr) {
      return NextResponse.json(
        { error: 'আজকের কাজ সম্পন্ন হয়েছে। আগামীকাল (রাত ১২টার পর) আবার চেষ্টা করুন!' },
        { status: 400 }
      )
    }

    // Sum daily_income of ALL owned VIP plans (free VIP0 daily reward is ৳10)
    const ownedVips = getOwnedVips(dbUser)
    let reward = 10
    let vipLabel = 'VIP0'
    let isFreePlan = true

    if (ownedVips.length > 0) {
      const ownedPlans = await db
        .collection('equipment_plans')
        .find({ level: { $in: ownedVips } })
        .sort({ level: 1 })
        .toArray()

      if (ownedPlans.length > 0) {
        reward = round2(ownedPlans.reduce((sum, p) => sum + Number(p.daily_income || 0), 0))
        vipLabel = ownedPlans.map((p) => `VIP${p.level}`).join(' + ')
        isFreePlan = false
      }
    }

    const timestamp = formatTimestamp(now)
    await db.collection('users').updateOne(
      { id: Number(user.id) },
      {
        $set: {
          balance: round2(Number(dbUser.balance) + reward),
          total_income: round2(Number(dbUser.total_income) + reward),
          today_income: round2(lastDateStr === todayStr ? Number(dbUser.today_income) + reward : reward),
          last_power_at: timestamp,
          last_power_date: todayStr,
        },
      }
    )

    const recId = await getNextId(db, 'user_records')
    await db.collection('user_records').insertOne({
      id: recId,
      user_id: Number(user.id),
      title: `Start Power Reward (${vipLabel})`,
      category: 'Power',
      amount: reward,
      created_at: timestamp,
    })

    // Distribute 3-level Daily Income Commission: L1=12%, L2=6%, L3=3% (Paid VIP plans only)
    if (!isFreePlan) {
      let nextRefCode = dbUser.referred_by
      for (const tier of DAILY_COMMISSION_RATES) {
        if (!nextRefCode) break
        const referrer = await db.collection('users').findOne({ refer_code: nextRefCode })
        if (!referrer) break

        const commission = round2(reward * tier.rate)
        if (commission > 0) {
          await db.collection('users').updateOne(
            { id: Number(referrer.id) },
            {
              $set: {
                balance: round2(Number(referrer.balance) + commission),
                total_income: round2(Number(referrer.total_income) + commission),
                today_income: round2(Number(referrer.today_income) + commission),
              },
            }
          )
          const commRecId = await getNextId(db, 'user_records')
          await db.collection('user_records').insertOne({
            id: commRecId,
            user_id: Number(referrer.id),
            title: `Level ${tier.level} Daily Commission (${tier.label}) - ${dbUser.name}`,
            category: 'Commission',
            amount: commission,
            created_at: timestamp,
          })
        }

        nextRefCode = referrer.referred_by
      }
    }

    return NextResponse.json({ ok: true, reward })
  } catch (err) {
    console.error('Start power error:', err)
    return NextResponse.json({ error: 'Failed to start power.' }, { status: 500 })
  }
}
