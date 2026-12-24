import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getDb, formatTimestamp } from '@/lib/db'
import { formatBDT } from '@/lib/i18n'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const db = getDb()
  const deposits = db
    .prepare('SELECT * FROM deposits WHERE user_id = ? ORDER BY id DESC')
    .all(user.id)

  return NextResponse.json({ deposits })
}

export async function POST(req) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const methodRaw = String(body.method || 'Nagad')
    const amount = Number(body.amount || 0)

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: 'Please enter a valid deposit amount.' }, { status: 400 })
    }

    let method = 'Nagad'
    let currency = 'BDT'
    let channel = 'sendmoney'
    let displayAmount = `৳${formatBDT(amount)}`
    let bdtEquivalent = amount

    if (methodRaw.toLowerCase().includes('bkash') || methodRaw.toLowerCase().includes('b kash')) {
      method = 'B Kash'
      currency = 'BDT'
      channel = 'sendmoney'
      displayAmount = `৳${formatBDT(amount)}`
      bdtEquivalent = amount
    } else if (methodRaw.toLowerCase().includes('usdt')) {
      if (amount < 10) {
        return NextResponse.json({ error: 'Minimum USDT deposit is $10.' }, { status: 400 })
      }
      method = 'USDT'
      currency = 'USD'
      channel = 'USDT(TRC20), USDT(BEP20)'
      displayAmount = `${amount}$`
      bdtEquivalent = amount * 127
    } else {
      if (amount < 100) {
        return NextResponse.json({ error: 'Minimum deposit amount is ৳100.' }, { status: 400 })
      }
      method = 'Nagad'
    }

    const db = getDb()
    const now = formatTimestamp()
    const res = db
      .prepare(
        `INSERT INTO deposits (user_id, amount, currency, display_amount, method, channel, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?)`
      )
      .run(user.id, amount, currency, displayAmount, method, channel, now)

    return NextResponse.json({
      ok: true,
      deposit: {
        id: Number(res.lastInsertRowid),
        amount,
        bdtEquivalent,
        currency,
        display_amount: displayAmount,
        method,
        channel,
        status: 'Pending',
        created_at: now,
      },
    })
  } catch (err) {
    console.error('Deposit error:', err)
    return NextResponse.json({ error: 'Failed to submit deposit.' }, { status: 500 })
  }
}
