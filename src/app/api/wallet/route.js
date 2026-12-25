import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb, getNextId, formatTimestamp, maskAddress } from '@/lib/mongo'

export async function POST(req) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const db = await getMongoDb()
    const existing = await db.collection('bound_wallets').findOne({ user_id: Number(user.id) })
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

    const id = await getNextId(db, 'bound_wallets')
    const now = formatTimestamp()
    await db.collection('bound_wallets').insertOne({
      id,
      user_id: Number(user.id),
      wallet_type: walletType,
      account_address: accountAddress,
      created_at: now,
    })

    return NextResponse.json({
      ok: true,
      boundWallet: {
        id,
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
