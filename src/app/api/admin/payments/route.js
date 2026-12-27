import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb, getNextId, formatTimestamp, logAdminAudit } from '@/lib/mongo'

export async function POST(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const method = String(body.method || 'Nagad').trim()
    const label = String(body.label || '').trim()
    const accountValue = String(body.account_value || '').trim()
    const channel = String(body.channel || 'sendmoney').trim()
    const isActive = body.is_active === false || Number(body.is_active) === 0 ? 0 : 1
    const maxLimit = Number(body.max_limit || (method.toLowerCase() === 'usdt' ? 0 : 25000))

    if (!label || !accountValue) {
      return NextResponse.json({ error: 'Label and account number/address are required.' }, { status: 400 })
    }

    const db = await getMongoDb()
    const id = await getNextId(db, 'payment_methods')
    await db.collection('payment_methods').insertOne({
      id,
      method,
      label,
      account_value: accountValue,
      channel,
      max_limit: Number.isFinite(maxLimit) && maxLimit >= 0 ? maxLimit : 0,
      used_amount: 0,
      is_active: isActive,
      created_at: formatTimestamp(),
    })

    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: 'PAYMENT_ADDED',
      target: `${method} — ${label}`,
      details: `${accountValue} (${channel})`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Payment create error:', err)
    return NextResponse.json({ error: 'Failed to add payment account.' }, { status: 500 })
  }
}

export async function PATCH(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const id = Number(body.id)
    const method = String(body.method || 'Nagad').trim()
    const label = String(body.label || '').trim()
    const accountValue = String(body.account_value || '').trim()
    const channel = String(body.channel || 'sendmoney').trim()
    const isActive = body.is_active === false || Number(body.is_active) === 0 ? 0 : 1

    if (!id || !label || !accountValue) {
      return NextResponse.json({ error: 'Missing required payment fields.' }, { status: 400 })
    }

    const db = await getMongoDb()
    if (body.resetUsed && id) {
      await db.collection('payment_methods').updateOne({ id }, { $set: { used_amount: 0 } })
      await logAdminAudit(db, {
        adminUsername: admin.username,
        action: 'PAYMENT_RESET_USAGE',
        target: `${method} — ${label}`,
        details: `ID: #${id} used_amount reset to 0`,
      })
      return NextResponse.json({ ok: true })
    }

    const updates = { method, label, account_value: accountValue, channel, is_active: isActive }
    if (body.max_limit !== undefined) {
      const lim = Number(body.max_limit)
      if (Number.isFinite(lim) && lim >= 0) updates.max_limit = lim
    }
    if (body.used_amount !== undefined) {
      const used = Number(body.used_amount)
      if (Number.isFinite(used) && used >= 0) updates.used_amount = used
    }

    await db.collection('payment_methods').updateOne({ id }, { $set: updates })

    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: 'PAYMENT_UPDATED',
      target: `${method} — ${label}`,
      details: `${accountValue} · Active: ${isActive ? 'ON' : 'OFF'}`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Payment update error:', err)
    return NextResponse.json({ error: 'Failed to update payment account.' }, { status: 500 })
  }
}

export async function DELETE(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { searchParams } = new URL(req.url)
    const id = Number(searchParams.get('id'))
    if (!id) return NextResponse.json({ error: 'Missing id.' }, { status: 400 })

    const db = await getMongoDb()
    await db.collection('payment_methods').deleteOne({ id })
    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: 'PAYMENT_DELETED',
      target: `Payment #${id}`,
    })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Payment delete error:', err)
    return NextResponse.json({ error: 'Failed to delete payment account.' }, { status: 500 })
  }
}
