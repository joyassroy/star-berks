import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb, logAdminAudit } from '@/lib/mongo'

export async function PATCH(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const id = Number(body.id)
    const dailyIncome = Number(body.daily_income)
    const cashPledge = Number(body.cash_pledge)
    const upgradeBonus = Number(body.upgrade_bonus)

    if (!id || !Number.isFinite(dailyIncome) || !Number.isFinite(cashPledge) || !Number.isFinite(upgradeBonus)) {
      return NextResponse.json({ error: 'Invalid equipment plan values.' }, { status: 400 })
    }

    const db = await getMongoDb()
    const updates = {
      daily_income: dailyIncome,
      cash_pledge: cashPledge,
      upgrade_bonus: upgradeBonus,
    }
    if (body.image && typeof body.image === 'string') {
      updates.image = body.image.trim()
    }
    await db.collection('equipment_plans').updateOne({ id }, { $set: updates })

    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: 'PLAN_UPDATED',
      target: `Plan #${id}`,
      details: `Income: ৳${dailyIncome} · Pledge: ৳${cashPledge} · Bonus: ৳${upgradeBonus}`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Equipment update error:', err)
    return NextResponse.json({ error: 'Failed to update equipment plan.' }, { status: 500 })
  }
}
