import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb, logAdminAudit, stripMongoId } from '@/lib/mongo'

export async function POST(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const level = Math.floor(Number(body.level))
    const dailyIncome = Number(body.daily_income)
    const cashPledge = Number(body.cash_pledge)
    const upgradeBonus = Number(body.upgrade_bonus ?? 0)
    const rawName = typeof body.name === 'string' ? body.name.trim() : ''
    const name = rawName || `Vip ${level}`
    const image =
      typeof body.image === 'string' && body.image.trim()
        ? body.image.trim()
        : '/images/vip4.jpg'

    if (!Number.isInteger(level) || level < 1) {
      return NextResponse.json({ error: 'VIP Level must be a positive integer (1 or higher).' }, { status: 400 })
    }
    if (!Number.isFinite(dailyIncome) || dailyIncome < 0 || !Number.isFinite(cashPledge) || cashPledge < 0 || !Number.isFinite(upgradeBonus) || upgradeBonus < 0) {
      return NextResponse.json({ error: 'Income, pledge, and bonus must be valid non-negative numbers.' }, { status: 400 })
    }

    const db = await getMongoDb()
    const existingLevel = await db.collection('equipment_plans').findOne({ level })
    if (existingLevel) {
      return NextResponse.json({ error: `VIP ${level} already exists. Choose a different level number.` }, { status: 400 })
    }

    const [maxDoc] = await db.collection('equipment_plans').find({}).sort({ id: -1 }).limit(1).toArray()
    const nextId = Number(maxDoc?.id || 0) + 1
    await db.collection('counters').updateOne(
      { _id: 'equipment_plans' },
      { $max: { seq: nextId } },
      { upsert: true }
    )

    const newPlan = {
      id: nextId,
      level,
      name,
      daily_income: dailyIncome,
      cash_pledge: cashPledge,
      upgrade_bonus: upgradeBonus,
      image,
    }
    await db.collection('equipment_plans').insertOne(newPlan)

    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: 'PLAN_CREATED',
      target: `Plan #${nextId} (VIP ${level})`,
      details: `${name} · Income: ৳${dailyIncome} · Pledge: ৳${cashPledge} · Bonus: ৳${upgradeBonus}`,
    })

    return NextResponse.json({ ok: true, plan: stripMongoId(newPlan) })
  } catch (err) {
    console.error('Equipment create error:', err)
    return NextResponse.json({ error: 'Failed to create equipment plan.' }, { status: 500 })
  }
}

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
    const existing = await db.collection('equipment_plans').findOne({ id })
    if (!existing) {
      return NextResponse.json({ error: 'Equipment plan not found.' }, { status: 404 })
    }

    const updates = {
      daily_income: dailyIncome,
      cash_pledge: cashPledge,
      upgrade_bonus: upgradeBonus,
    }

    if (body.level !== undefined) {
      const nextLevel = Math.floor(Number(body.level))
      if (!Number.isInteger(nextLevel) || nextLevel < 1) {
        return NextResponse.json({ error: 'VIP Level must be a positive integer (1 or higher).' }, { status: 400 })
      }
      if (nextLevel !== Number(existing.level)) {
        const conflict = await db.collection('equipment_plans').findOne({ level: nextLevel, id: { $ne: id } })
        if (conflict) {
          return NextResponse.json({ error: `VIP ${nextLevel} already exists.` }, { status: 400 })
        }
      }
      updates.level = nextLevel
    }

    if (typeof body.name === 'string' && body.name.trim()) {
      updates.name = body.name.trim()
    } else if (updates.level !== undefined) {
      updates.name = `Vip ${updates.level}`
    }

    if (body.image && typeof body.image === 'string') {
      updates.image = body.image.trim()
    }

    await db.collection('equipment_plans').updateOne({ id }, { $set: updates })

    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: 'PLAN_UPDATED',
      target: `Plan #${id}`,
      details: `Level: ${updates.level ?? existing.level} · Income: ৳${dailyIncome} · Pledge: ৳${cashPledge} · Bonus: ৳${upgradeBonus}`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Equipment update error:', err)
    return NextResponse.json({ error: 'Failed to update equipment plan.' }, { status: 500 })
  }
}

export async function DELETE(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { searchParams } = new URL(req.url)
    const id = Number(searchParams.get('id'))
    if (!id) {
      return NextResponse.json({ error: 'Missing plan id.' }, { status: 400 })
    }

    const db = await getMongoDb()
    const existing = await db.collection('equipment_plans').findOne({ id })
    if (!existing) {
      return NextResponse.json({ error: 'Equipment plan not found.' }, { status: 404 })
    }

    await db.collection('equipment_plans').deleteOne({ id })

    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: 'PLAN_DELETED',
      target: `Plan #${id} (VIP ${existing.level})`,
      details: `Deleted ${existing.name}`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Equipment delete error:', err)
    return NextResponse.json({ error: 'Failed to delete equipment plan.' }, { status: 500 })
  }
}
