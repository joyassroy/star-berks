import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb, getNextId, getSiteConfig, formatTimestamp, stripMongoId } from '@/lib/mongo'
import { formatBDT } from '@/lib/i18n'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const db = await getMongoDb()
  const deposits = (
    await db.collection('deposits').find({ user_id: Number(user.id) }).sort({ id: -1 }).toArray()
  ).map(stripMongoId)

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

    const db = await getMongoDb()
    const { settings, paymentMethods } = await getSiteConfig(db)
    const rate = Number(settings.usdt_rate || 127)

    let method = 'Nagad'
    let currency = 'BDT'
    let channel = 'sendmoney'
    let displayAmount = `৳${formatBDT(amount)}`
    let bdtEquivalent = amount
    let assignedAccount = body.target_account ? String(body.target_account).trim() : null

    const cleanTxid = body.txid ? String(body.txid).trim().toUpperCase().replace(/\s+/g, '') : null

    if (methodRaw.toLowerCase().includes('bkash') || methodRaw.toLowerCase().includes('b kash')) {
      if (amount < 1250) {
        return NextResponse.json({ error: 'Minimum deposit amount for bKash / Nagad is ৳1,250.' }, { status: 400 })
      }
      if (!cleanTxid || !/^[A-Z0-9]{8,12}$/.test(cleanTxid)) {
        return NextResponse.json(
          { error: 'সঠিক bKash TrxID দিন (৮-১২ অক্ষরের ইংরেজি অক্ষর ও সংখ্যা, সাধারণত ১০ অক্ষর)।' },
          { status: 400 }
        )
      }
      method = 'B Kash'
      currency = 'BDT'
      channel = 'sendmoney'
      displayAmount = `৳${formatBDT(amount)}`
      bdtEquivalent = amount
      const candidates = paymentMethods.filter((p) => String(p.method).toLowerCase() === 'bkash')
      const matched = assignedAccount ? candidates.find((p) => p.account_value === assignedAccount) : null
      const chosen =
        matched ||
        candidates.find((p) => !p.max_limit || Number(p.max_limit) <= 0 || Number(p.used_amount || 0) < Number(p.max_limit)) ||
        candidates[0]
      if (chosen) {
        assignedAccount = chosen.account_value
        channel = chosen.channel || channel
      }
    } else if (methodRaw.toLowerCase().includes('usdt')) {
      if (amount < 10) {
        return NextResponse.json({ error: 'Minimum USDT deposit is $10.' }, { status: 400 })
      }
      method = 'USDT'
      currency = 'USD'
      channel = 'USDT(TRC20), USDT(BEP20)'
      displayAmount = `${amount}$`
      bdtEquivalent = amount * rate
    } else {
      if (amount < 1250) {
        return NextResponse.json({ error: 'Minimum deposit amount for bKash / Nagad is ৳1,250.' }, { status: 400 })
      }
      if (!cleanTxid || !/^[A-Z0-9]{8,15}$/.test(cleanTxid)) {
        return NextResponse.json(
          { error: 'সঠিক Nagad TxnID দিন (৮-১৫ অক্ষরের ইংরেজি অক্ষর ও সংখ্যা, সাধারণত ১০-১২ অক্ষর)।' },
          { status: 400 }
        )
      }
      const candidates = paymentMethods.filter((p) => String(p.method).toLowerCase() === 'nagad')
      const matched = assignedAccount ? candidates.find((p) => p.account_value === assignedAccount) : null
      const chosen =
        matched ||
        candidates.find((p) => !p.max_limit || Number(p.max_limit) <= 0 || Number(p.used_amount || 0) < Number(p.max_limit)) ||
        candidates[0]
      if (chosen) {
        assignedAccount = chosen.account_value
        channel = chosen.channel || channel
      }
    }

    const id = await getNextId(db, 'deposits')
    const now = formatTimestamp()
    const deposit = {
      id,
      user_id: Number(user.id),
      amount,
      currency,
      display_amount: displayAmount,
      method,
      channel: body.channel ? String(body.channel).trim() : channel,
      txid: method === 'USDT' ? null : cleanTxid,
      proof_image: body.proof_image ? String(body.proof_image).trim() : null,
      target_account: assignedAccount,
      status: 'Pending',
      created_at: now,
    }
    await db.collection('deposits').insertOne(deposit)

    return NextResponse.json({ ok: true, deposit: { ...stripMongoId(deposit), bdtEquivalent } })
  } catch (err) {
    console.error('Deposit error:', err)
    return NextResponse.json({ error: 'Failed to submit deposit.' }, { status: 500 })
  }
}
