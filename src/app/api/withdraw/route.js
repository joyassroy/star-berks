import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getDb, verifyPassword, formatTimestamp } from '@/lib/db'
import { formatBDT } from '@/lib/i18n'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const db = getDb()
  const withdrawals = db
    .prepare('SELECT * FROM withdrawals WHERE user_id = ? ORDER BY id DESC')
    .all(user.id)

  return NextResponse.json({ withdrawals })
}

export async function POST(req) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const db = getDb()
    const wallet = db.prepare('SELECT * FROM bound_wallets WHERE user_id = ?').get(user.id)
    if (!wallet) {
      return NextResponse.json({ error: 'Please bind your E-Wallet account first.' }, { status: 400 })
    }

    const dbUser = db.prepare('SELECT balance, withdraw_password_hash FROM users WHERE id = ?').get(user.id)
    if (!dbUser.withdraw_password_hash) {
      return NextResponse.json({ error: 'Please set your withdrawal password in Account first.' }, { status: 400 })
    }

    const body = await req.json()
    const amount = Number(body.amount || 0)
    const password = String(body.password || '')

    const isUsdt = wallet.wallet_type.toLowerCase().includes('usdt')
    if (isUsdt && amount < 10) {
      return NextResponse.json({ error: 'Minimum withdrawal for USDT is 10 USDT.' }, { status: 400 })
    }
    if (!isUsdt && (amount < 200 || amount > 25000)) {
      return NextResponse.json({ error: 'Withdrawal amount must be between ৳200 and ৳25,000.' }, { status: 400 })
    }

    if (!verifyPassword(password, dbUser.withdraw_password_hash)) {
      return NextResponse.json({ error: 'Incorrect withdrawal password.' }, { status: 403 })
    }

    const deductAmount = isUsdt ? amount * 127 : amount
    if (dbUser.balance < deductAmount) {
      return NextResponse.json({ error: 'Insufficient available balance.' }, { status: 400 })
    }

    const fee = Number((amount * 0.15).toFixed(2))
    const netAmount = Number((amount - fee).toFixed(2))
    const methodLabel = isUsdt ? 'USDT' : wallet.wallet_type.toLowerCase().includes('bkash') ? 'B Kash' : 'Nagad'
    const currency = isUsdt ? 'USD' : 'BDT'
    const displayAmount = isUsdt ? `$${amount}` : `৳${formatBDT(amount)}`
    const now = formatTimestamp()

    db.prepare('UPDATE users SET balance = ROUND(balance - ?, 2) WHERE id = ?').run(deductAmount, user.id)
    const res = db
      .prepare(
        `INSERT INTO withdrawals (user_id, amount, fee, net_amount, currency, display_amount, method, target_address, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)`
      )
      .run(user.id, amount, fee, netAmount, currency, displayAmount, methodLabel, wallet.account_address, now)

    return NextResponse.json({
      ok: true,
      withdrawal: {
        id: Number(res.lastInsertRowid),
        amount,
        fee,
        net_amount: netAmount,
        display_amount: displayAmount,
        method: methodLabel,
        status: 'Pending',
        created_at: now,
      },
    })
  } catch (err) {
    console.error('Withdraw error:', err)
    return NextResponse.json({ error: 'Failed to submit withdrawal.' }, { status: 500 })
  }
}
