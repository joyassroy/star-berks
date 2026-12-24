import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getDb, formatTimestamp, maskAddress } from '@/lib/db'

export async function POST(req) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const db = getDb()
    const existing = db.prepare('SELECT id FROM bound_wallets WHERE user_id = ?').get(user.id)
    if (existing) {
      return NextResponse.json(
        { error: 'Account details can only be bound once. Contact admin to modify.' },
        { status: 409 }
      )
    }

    const body = await req.json()
    const walletType = String(body.walletType || '').trim()
    const accountAddress = String(body.accountAddress || '').trim()

    if (!walletType || !accountAddress) {
      return NextResponse.json({ error: 'Please select an e-wallet and enter your account address.' }, { status: 400 })
    }
    if (accountAddress.length < 8) {
      return NextResponse.json({ error: 'Enter a valid account number or USDT address.' }, { status: 400 })
    }

    const now = formatTimestamp()
    const res = db
      .prepare('INSERT INTO bound_wallets (user_id, wallet_type, account_address, created_at) VALUES (?, ?, ?, ?)')
      .run(user.id, walletType, accountAddress, now)

    return NextResponse.json({
      ok: true,
      boundWallet: {
        id: Number(res.lastInsertRowid),
        walletType,
        accountAddress,
        maskedAddress: maskAddress(accountAddress, walletType),
        createdAt: now,
      },
    })
  } catch (err) {
    console.error('Wallet bind error:', err)
    return NextResponse.json({ error: 'Failed to bind account.' }, { status: 500 })
  }
}
