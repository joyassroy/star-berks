import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getDb, formatTimestamp } from '@/lib/db'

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

    if (!label || !accountValue) {
      return NextResponse.json({ error: 'Label and account number/address are required.' }, { status: 400 })
    }

    const db = getDb()
    db.prepare(
      'INSERT INTO payment_methods (method, label, account_value, channel, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(method, label, accountValue, channel, isActive, formatTimestamp())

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

    const db = getDb()
    db.prepare(
      'UPDATE payment_methods SET method = ?, label = ?, account_value = ?, channel = ?, is_active = ? WHERE id = ?'
    ).run(method, label, accountValue, channel, isActive, id)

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

    const db = getDb()
    db.prepare('DELETE FROM payment_methods WHERE id = ?').run(id)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Payment delete error:', err)
    return NextResponse.json({ error: 'Failed to delete payment account.' }, { status: 500 })
  }
}
