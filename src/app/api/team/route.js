import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb, round2 } from '@/lib/mongo'

function shapeMember(u) {
  return {
    id: u.id,
    uid: u.uid,
    name: u.name,
    phone: u.phone,
    vip_level: Number(u.vip_level || 0),
    recharge_total: Number(u.recharge_total || 0),
    total_income: Number(u.total_income || 0),
    refer_code: u.refer_code,
    created_at: u.created_at,
  }
}

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const db = await getMongoDb()

  // Level 1: directly referred by current user's refer_code
  const l1Docs = await db
    .collection('users')
    .find({ referred_by: user.refer_code })
    .sort({ id: -1 })
    .toArray()

  // Level 2: referred by Level 1 members
  const l1Codes = l1Docs.map((u) => u.refer_code).filter(Boolean)
  const l2Docs = l1Codes.length
    ? await db
        .collection('users')
        .find({ referred_by: { $in: l1Codes } })
        .sort({ id: -1 })
        .toArray()
    : []

  // Level 3: referred by Level 2 members
  const l2Codes = l2Docs.map((u) => u.refer_code).filter(Boolean)
  const l3Docs = l2Codes.length
    ? await db
        .collection('users')
        .find({ referred_by: { $in: l2Codes } })
        .sort({ id: -1 })
        .toArray()
    : []

  const level1 = l1Docs.map(shapeMember)
  const level2 = l2Docs.map(shapeMember)
  const level3 = l3Docs.map(shapeMember)
  const allMembers = [...level1, ...level2, ...level3]

  const commissionRecords = await db
    .collection('user_records')
    .find({ user_id: Number(user.id), category: 'Commission' })
    .toArray()

  const totalEarning = round2(
    commissionRecords.reduce((sum, r) => sum + Number(r.amount || 0), 0)
  )

  return NextResponse.json({
    stats: {
      totalAccounts: allMembers.length,
      deposited: allMembers.filter((m) => m.recharge_total > 0).length,
      totalDeposit: round2(allMembers.reduce((sum, m) => sum + m.recharge_total, 0)),
      totalEarning,
    },
    rates: {
      depositLevel1: 10,
      dailyLevel1: 12,
      dailyLevel2: 6,
      dailyLevel3: 3,
    },
    level1,
    level2,
    level3,
  })
}
