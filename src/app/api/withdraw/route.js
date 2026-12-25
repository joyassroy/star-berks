import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb, getNextId, getSiteConfig, verifyPassword, formatTimestamp, round2, stripMongoId } from '@/lib/mongo'
import { formatBDT } from '@/lib/i18n'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const db = await getMongoDb()
  const withdrawals = (
    await db.collection('withdrawals').find({ user_id: Number(user.id) }).sort({ id: -1 }).toArray()
  ).map(stripMongoId)

  return NextResponse.json({ withdrawals })
}

export async function POST(req) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const db = await getMongoDb()
    const wallet = await db.collection('bound_wallets').findOne({ user_id: Number(user.id) })
    if (!wallet) {
      return NextResponse.json({ error: 'Please bind your E-Wallet account first.' }, { status: 400 })
    }

    const dbUser = await db.collection('users').findOne({ id: Number(user.id) })
    if (!dbUser?.withdraw_password_hash) {
      return NextResponse.json({ error: 'Please set your withdrawal password in Account first.' }, { status: 400 })
    }

    const { settings } = await getSiteConfig(db)
    const minBdt = Number(settings.withdraw_min_bdt || 200)
    const minUsdt = Number(settings.withdraw_min_usdt || 10)
    const feePct = Number(settings.withdraw_fee_percent || 15) / 100
    const rate = Number(settings.usdt_rate || 127)

    const body = await req.json()
    const amount = Number(body.amount || 0)
    const password = String(body.password || '')

    const isUsdt = wallet.wallet_type.toLowerCase().includes('usdt')
    if (isUsdt && amount < minUsdt) {
      return NextResponse.json({ error: `Minimum withdrawal for USDT is ${minUsdt} USDT.` }, { status: 400 })
    }
    if (!isUsdt && (amount < minBdt || amount > 25000)) {
      return NextResponse.json({ error: `Withdrawal amount must be between ৳${minBdt} and ৳25,000.` }, { status: 400 })
    }

    if (!verifyPassword(password, dbUser.withdraw_password_hash)) {
      return NextResponse.json({ error: 'Incorrect withdrawal password.' }, { status: 403 })
    }

    const deductAmount = isUsdt ? amount * rate : amount
    if (Number(dbUser.balance) < deductAmount) {
      return NextResponse.json({ error: 'Insufficient available balance.' }, { status: 400 })
    }

    const fee = round2(amount * feePct)
    const netAmount = round2(amount - fee)
    const methodLabel = isUsdt ? 'USDT' : wallet.wallet_type.toLowerCase().includes('bkash') ? 'B Kash' : 'Nagad'
    const currency = isUsdt ? 'USD' : 'BDT'
    const displayAmount = isUsdt ? `$${amount}` : `৳${formatBDT(amount)}`
    const now = formatTimestamp()

    await db.collection('users').updateOne(
      { id: Number(user.id) },
      { $set: { balance: round2(Number(dbUser.balance) - deductAmount) } }
    )

    const id = await getNextId(db, 'withdrawals')
    const withdrawal = {
      id,
      user_id: Number(user.id),
      amount,
      fee,
      net_amount: netAmount,
      currency,
      display_amount: displayAmount,
      method: methodLabel,
      target_address: wallet.account_address,
      status: 'Pending',
      created_at: now,
    }
    await db.collection('withdrawals').insertOne(withdrawal)

    return NextResponse.json({ ok: true, withdrawal: stripMongoId(withdrawal) })
  } catch (err) {
    console.error('Withdraw error:', err)
    return NextResponse.json({ error: 'Failed to submit withdrawal.' }, { status: 500 })
  }
}
